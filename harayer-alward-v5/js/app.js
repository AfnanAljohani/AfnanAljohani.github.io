/* المنطق الرئيسي للموقع: التنقل، الكتالوج، الطلبات، تنسيق الباقة، والأقسام */
{
const C = window.STORE_CONFIG, K = window.CATALOG, KN = window.KNOWLEDGE, A = window.ART, WA = window.WA;
const ILLUS = C.SHOW_ILLUSTRATIONS !== false;
K.bouquets = K.bouquets.filter(b => !b.hidden);
// الخدمات المخفية من config.js
const flagOn = x => !x.flag || !!C[x.flag];
K.sections = K.sections.filter(flagOn); KN.faq = KN.faq.filter(flagOn);
document.querySelectorAll('[data-flag]').forEach(e => { if (!C[e.dataset.flag]) e.remove(); });
// روابط لأقسام انخفت لأنها بدون صور
document.querySelectorAll('a[href^="#col-"]').forEach(a => { if (K.collections[a.getAttribute('href').slice(5)]) return; const n = a.nextElementSibling; if (n?.tagName === 'I') n.remove(); (a.closest('li') || a).remove(); });
if (!ILLUS) {
  K.bouquets = K.bouquets.filter(b => b.real);
  const hasCatPhotos = (window.HARAYER_CATALOG || []).some(x => x.img);
  K.sections = K.sections.filter(x => !['designs', 'flowers'].includes(x.id) && (x.id !== 'catalog' || hasCatPhotos));
  document.documentElement.classList.add('no-illus');
  if (hasCatPhotos) document.documentElement.classList.add('has-cat-photos');
}
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = (arr, id) => arr.find(x => x.id === id);
const pal = id => byId(K.palettes, id) || K.palettes[0];
const wrapOf = id => byId(K.wraps, id) || K.wraps[0];
const money = p => p == null ? 'اطلبي السعر' : Number(p).toLocaleString('ar-SA') + ' ' + C.CURRENCY;
const kindLabel = k => ({ illustration: 'رسم توضيحي', inspiration: 'صورة إلهام', shop: 'من أعمالنا', ai: '', 'ai-edit': '' }[k] || ''); // صور الذكاء الاصطناعي بدون وسم على الصورة (ملاحظة صغيرة في صفحة الباقة)
const dayName = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('ar-SA-u-ca-gregory', { weekday: 'long' }); };
const timeTxt = t => { if (!t) return ''; let [h, m] = t.split(':').map(Number); const pm = h >= 12; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${pm ? 'مساءً' : 'صباحًا'}`; };
// الوقت الحالي بتوقيت السعودية (+3) مهما كان توقيت جهاز الزبونة
const nowKSA = () => { const d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 180) * 60000); };
const todayISO = () => { const d = nowKSA(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const niceDate = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('ar-SA-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };

let toastT;
window.toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };

/* ───── السلة (تنحفظ في المتصفح) ───── */
const CART_KEY = 'harayer-cart';
let cart = []; try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]').filter(i => byId(K.bouquets, i.id)); } catch (e) { cart = []; }
const cartCount = () => cart.reduce((a, i) => a + i.qty, 0);
function updBadge() { $$('[data-cart-count]').forEach(e => { const n = cartCount(); e.textContent = n.toLocaleString('ar-SA'); e.hidden = !n; }); }
function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { } updBadge(); if (typeof renderS6 === 'function') renderS6(); }
function addToCart(id, qty) { const it = cart.find(i => i.id === id); if (it) it.qty = Math.min(20, it.qty + qty); else cart.push({ id, qty }); saveCart(); toast('انضافت للسلة 🌷'); }
const qtyCtl = (id, q) => `<div class="qty" role="group" aria-label="الكمية"><button type="button" data-q="-1" ${id ? `data-id="${id}"` : ''} aria-label="أنقصي الكمية">−</button><output aria-live="polite">${q.toLocaleString('ar-SA')}</output><button type="button" data-q="1" ${id ? `data-id="${id}"` : ''} aria-label="زيدي الكمية">+</button></div>`;
const askLink = b => WA.link(`السلام عليكم، كم سعر باقة «${b.name}»${b.code ? ' (' + b.code + ')' : ''} من ${C.STORE_NAME}؟ 🌷`);
const priceUI = (b, attr = '') => b.price == null && WA.ready() ? `<a class="ask" href="${esc(askLink(b))}" target="_blank" rel="noopener" aria-label="اسألي عن سعر باقة ${esc(b.name)} على واتساب">اسألي عن السعر</a>` : `<span class="price"${attr}>${lineTotal(b, 1)}</span>`;
const lineTotal = (b, q) => b.price == null ? 'اطلبي السعر' : (b.priceFrom ? 'من ' : '') + money(b.price * q);
const exactPrice = b => b.price != null && !b.priceFrom;

function photo(b, cls = 'ph', withBadge = false) { // صورة الباقة: حقيقية لو موجودة، وإلا رسم
  const img = (cls === 'ph' && b.cover ? { src: b.cover, kind: b.coverKind || 'shop' } : null) || (b.images && b.images[0]) || b.image || {};
  const inner = img.src ? `<img class="real" src="${esc(img.src)}" alt="باقة ${esc(b.name)}" loading="lazy">`
    : ILLUS ? A.bouquet({ colors: pal(b.palette).colors, wrap: wrapOf(b.wrap).color, size: b.size, label: 'رسم توضيحي لباقة ' + b.name })
      : `<span class="no-ph">${esc(b.name)}</span>`;
  const flags = [kindLabel(img.kind) && `<span class="kind">${kindLabel(img.kind)}</span>`, withBadge && b.badge && `<span class="bdg">${esc(b.badge)}</span>`].filter(Boolean).join('');
  return `<div class="${cls}${img.src ? ' has-photo' : ''}">${flags ? `<span class="flags">${flags}</span>` : ''}${inner}</div>`;
}

/* ───── المفضلة + تاريخ التوصيل المحفوظ ───── */
const FAV_KEY = 'harayer-favs', DATE_KEY = 'harayer-date';
let favs = []; try { favs = JSON.parse(localStorage.getItem(FAV_KEY) || '[]').filter(id => byId(K.bouquets, id)); } catch (e) { favs = []; }
const isFav = id => favs.includes(id);
function updFavBadge() { $$('[data-fav-count]').forEach(e => { e.textContent = favs.length.toLocaleString('ar-SA'); e.hidden = !favs.length; }); }
function toggleFav(id) {
  favs = isFav(id) ? favs.filter(x => x !== id) : [...favs, id];
  try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) { }
  updFavBadge();
  $$(`[data-fav="${id}"]`).forEach(b => { b.setAttribute('aria-pressed', isFav(id)); b.setAttribute('aria-label', (isFav(id) ? 'شيلي ' : 'أضيفي ') + byId(K.bouquets, id).name + (isFav(id) ? ' من المفضلة' : ' للمفضلة')); });
  toast(isFav(id) ? 'انحفظت بالمفضلة 🤍' : 'انشالت من المفضلة');
  if (document.body.dataset.view === 'favorites') renderFavs();
}
const plusDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const t = new Date(y, m - 1, d + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
const getDate = () => { try { const v = localStorage.getItem(DATE_KEY) || ''; return v >= todayISO() ? v : ''; } catch (e) { return ''; } };
function setDate(v) { try { v ? localStorage.setItem(DATE_KEY, v) : localStorage.removeItem(DATE_KEY); } catch (e) { } renderDbar(); }
const HEART = '<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
const favBtn = (b, cls = 'fav') => `<button type="button" class="${cls}" data-fav="${esc(b.id)}" aria-pressed="${isFav(b.id)}" aria-label="${isFav(b.id) ? 'شيلي ' + esc(b.name) + ' من المفضلة' : 'أضيفي ' + esc(b.name) + ' للمفضلة'}">${HEART}</button>`;
function gallery(b) {
  const ims = b.images || [];
  if (ims.length < 2) return photo(b, 'big-ph');
  return `<div class="gal">${photo(b, 'big-ph')}<div class="thumbs" role="group" aria-label="صور الباقة">${ims.map((im, i) =>
    `<button type="button" class="th" data-i="${i}" aria-pressed="${i === 0}" aria-label="الصورة ${i + 1} من ${ims.length}"><img src="${esc(im.src)}" alt=""></button>`).join('')}</div></div>`;
}
const card = b => `<article class="card"><a class="card-a" href="#bouquet-${esc(b.id)}">${photo(b, 'ph', true)}<div class="bd"><h3>${esc(b.name)}</h3>
 <p class="small muted occ-line" style="margin:0">${esc(b.occasions.slice(0, 2).map(o => byId(K.occasions, o)?.label).filter(Boolean).join(' · '))}</p></div></a>
 <div class="card-ft">${priceUI(b)}<button type="button" class="qa" data-add="${esc(b.id)}" aria-label="أضيفي ${esc(b.name)} للسلة"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2M12 12v5M9.5 14.5h5"/></svg><span>للسلة</span></button></div>
 ${favBtn(b)}</article>`;

/* ───── الإعدادات العامة ───── */
function applyConfig() {
  document.title = `توصيل ورد وهدايا في ${C.CITY} | ${C.STORE_NAME}`;
  $$('[data-city]').forEach(e => e.textContent = C.CITY);
  const at = v => String(v || '').trim().replace(/^@/, ''), ph = WA.number(), ic = d => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  $('#footContact').innerHTML = [
    ph && ['tel:+' + ph, 'الجوال', `+${ph.slice(0, 3)} ${ph.slice(3, 5)} ${ph.slice(5, 8)} ${ph.slice(8)}`, '<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>'],
    C.EMAIL && ['mailto:' + C.EMAIL, 'الإيميل', C.EMAIL, '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'],
    C.INSTAGRAM && ['https://www.instagram.com/' + at(C.INSTAGRAM) + '/', 'إنستقرام', '@' + at(C.INSTAGRAM), '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>'],
    C.TIKTOK && ['https://www.tiktok.com/@' + at(C.TIKTOK), 'تيك توك', '@' + at(C.TIKTOK), '<path d="M14 3v12.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.8 2.2 4.6 5 5"/>']
  ].filter(Boolean).map(([h, t, v, p]) => `<li><a href="${esc(h)}"${/^https/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${ic(p)}<span><small>${t}</small><bdi dir="ltr">${esc(v)}</bdi></span></a></li>`).join('');
  $('#subTeaser').hidden = !C.SUBSCRIPTIONS; $$('[data-sub-link]').forEach(e => e.hidden = !C.SUBSCRIPTIONS);
  $$('[data-store-name]').forEach(e => e.textContent = C.STORE_NAME);
  $$('[data-store-short]').forEach(e => e.textContent = C.STORE_NAME_SHORT);
  $$('[data-store-short-svg]').forEach(e => e.textContent = C.STORE_NAME_SHORT);
  $$('[data-bot-name]').forEach(e => e.textContent = C.BOT_NAME);
  if (C.BOT_AVATAR) { $('#botFab').innerHTML = $('.chat .av').innerHTML = `<img class="bot-av" src="${esc(C.BOT_AVATAR)}" alt="">`; }
  $$('[data-slogan]').forEach(e => e.textContent = C.SLOGAN || '');
  $$('[data-demo]').forEach(e => e.hidden = !K.demo);
  $('#footHours').textContent = 'ساعات العمل: ' + C.WORKING_HOURS;
  $('#yr').textContent = new Date().getFullYear().toLocaleString('ar-SA', { useGrouping: false });
  $$('[data-wa-direct]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    const msg = `السلام عليكم، عندي استفسار عن ${C.STORE_NAME} 🌷`;
    if (WA.ready()) window.open(WA.link(msg), '_blank', 'noopener') || (location.href = WA.link(msg));
    else toast('التواصل عبر واتساب بيتفعّل قريبًا 🌷');
  }));
}

/* ───── التنقل ───── */
const VIEWS = ['home', 'reminder', 'roses', 'collection', 'sections', 'shop', 'search', 'cart', 'favorites', 'order', 'finder', 'subscribe', 'flowers', 'designs', 'catalog', 'bouquet', 'custom', 'dabsh', 'cups', 'cars'];
function route() {
  let h; try { h = decodeURIComponent(location.hash.slice(1)) || 'home'; } catch (e) { h = 'home'; } // رابط خربان مثل #% يرجع للرئيسية
  let view = h, scrollTo = null;
  if (h.startsWith('bouquet-')) { view = 'bouquet'; renderBouquet(h.slice(8)); }
  else if (h === 'faq') { view = 'home'; scrollTo = '#faqBand'; }
  else if (h === 'start') { view = 'home'; scrollTo = '#occBand'; }
  else if (h.startsWith('order-')) { view = 'order'; PAY.orderPage(h.slice(6), $('#orderBox'), { esc, money, onPaid: () => { cart = []; saveCart(); } }); }
  else if (h.startsWith('dabsh') && !C.SHOW_DABSH) view = 'home';
  else if (h === 'cars' && !C.SHOW_CARS) view = 'home';
  else if (h === 'dabsh-request') { view = 'dabsh'; scrollTo = '#dabsh-form-anchor'; }
  else if (h === 'shop' || h.startsWith('shop/')) {
    view = 'shop'; Object.assign(filt, { occ: 'all', col: 'all', bud: 'all', for: 'all' });
    h.split('/').slice(1).forEach(part => { const [k, ...v] = part.split('-'); if (k in filt && k !== 'sort') filt[k] = v.join('-') || 'all'; }); if (!HAS_PRICES) filt.bud = 'all';
    renderShop();
    requestAnimationFrame(() => $$('#fOcc .chip[aria-pressed=true]').forEach(c => c.scrollIntoView({ block: 'nearest', inline: 'center' })));
  }
  else if (h === 'subscribe' && !C.SUBSCRIPTIONS) view = 'home';
  else if (h === 'roses' && !ROSES_ON) view = 'home';
  else if (h.startsWith('col-')) { if ((K.collections || {})[h.slice(4)]) { view = 'collection'; renderCollection(h.slice(4)); } else view = 'home'; }
  else if (!ILLUS && (h === 'designs' || h === 'flowers' || (h === 'catalog' && !document.documentElement.classList.contains('has-cat-photos')))) view = 'home';
  if (!VIEWS.includes(view)) view = 'home';
  $$('section[data-view]').forEach(s => s.classList.toggle('on', s.dataset.view === view));
  document.body.dataset.view = view;
  $$('.nav a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + h || (h === 'home' && a.getAttribute('href') === '#home')));
  $$('.nav a[aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
  $$('.tabbar a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + view));
  if (view === 'shop') $$('.nav a[href="#shop"]').forEach(a => a.setAttribute('aria-current', 'page'));
  SAUDI.view(view);
  if (view === 'favorites') renderFavs();
  if (view === 'finder') renderFinder();
  if (view === 'subscribe') renderSub();
  if (view === 'flowers') renderFlowers();
  if (view === 'designs') renderDesigns();
  if (view === 'catalog') renderCatalog();
  if (view === 'roses') renderRoses();
  if (view === 'home') renderS6();
  $('#nav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false');
  if (view === 'custom') renderBuilder();
  if (view === 'cart') renderCart();
  if (view === 'search') requestAnimationFrame(() => $('#q').focus());
  requestAnimationFrame(() => scrollTo ? $(scrollTo).scrollIntoView() : window.scrollTo(0, 0));
}

/* ───── الرئيسية ───── */
function renderHome() {
  $('#trustStrip').innerHTML = TRUST.map(t => `<div class="tr"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t[0]}</svg><span>${t[1]}</span></div>`).join('');
  $('#catRail').innerHTML = [{ id: 'all', icon: 'flower', name: 'كل الباقات', go: '#shop' }, ...K.sections.filter(x => x.id !== 'occasions')].map(x =>
    x.go ? `<a class="cat" href="${esc(x.go)}"><span class="ci">${svgI(ICONS[x.icon] || ICONS.gift)}</span><span>${esc(x.name)}</span></a>`
      : `<button type="button" class="cat" data-wa-sec="${esc(x.id)}"><span class="ci">${svgI(ICONS[x.icon] || ICONS.gift)}</span><span>${esc(x.name)}</span></button>`).join('');
  // صورة كل مناسبة من باقاتنا نفسها، بدون تكرار. ولو انكتب image للمناسبة في catalog.js ياخذ مكانها
  const used = new Set(), occPic = o => { if (o.image) return o.image; const l = K.bouquets.filter(b => b.real && !b.hidden && b.cover && b.occasions.includes(o.id)).sort((x, y) => x.occasions.indexOf(o.id) - y.occasions.indexOf(o.id)), b = l.find(x => !used.has(x.cover)) || l[0]; if (b) used.add(b.cover); return b?.cover; };
  $('#occRail').innerHTML = K.occasions.map(o => [o, occPic(o)]).map(([o, im]) => `<a class="occ" href="#shop/occ-${esc(o.id)}"><span class="ci${im ? ' has-img' : ''}">${im ? `<img src="${esc(im)}" alt="" loading="lazy">` : ''}${im ? '<i>' + svgI(OCC_IC[o.id] || ICONS.gift) + '</i>' : svgI(OCC_IC[o.id] || ICONS.gift)}</span><span>${esc(o.label)}</span></a>`).join('');
  const ppl = (K.recipients || []).map(r => [r, K.bouquets.filter(b => forMatch(b, r.id)).length]).filter(([, n]) => n);
  $('#peopleBand').hidden = !ppl.length;
  $('#peopleRail').innerHTML = ppl.map(([r, n]) => `<a class="person" href="#shop/for-${esc(r.id)}"><span class="ci${r.image ? ' has-img' : ''}">${r.image ? `<img src="${esc(r.image)}" alt="" loading="lazy">` : svgI(PPL_IC[r.id] || ICONS.gift)}</span><span><b>${esc(r.label)}</b><small>${n.toLocaleString('ar-SA')} ${n > 2 && n < 11 ? 'باقات' : 'باقة'}</small></span></a>`).join('');
  SAUDI.home();
  $('#footOcc').innerHTML = K.occasions.map(o => `<li><a href="#shop/occ-${esc(o.id)}">${esc(o.label)}</a></li>`).join('');
  $('#remOcc').innerHTML = K.occasions.map(o => `<option>${esc(o.label)}</option>`).join('') + '<option>مناسبة ثانية</option>';
  if ((K.reviews || []).length) {
    // g: "f" أيقونة بنت، "m" أيقونة ولد. والنجوم تطلع بس لو العميلة حطتها
    const who = g => `<svg class="who" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="var(--blush)"/>${g === 'm'
      ? '<path d="M9 42c1-9 7-13 15-13s14 4 15 13a24 24 0 0 1-30 0Z" fill="#5E7B3A"/><path d="M21 27h6v5l-3 3-3-3Z" fill="#E3B694"/><circle cx="24" cy="20" r="8" fill="#F0C9A8"/><path d="M15.500 20c-1-7 3-11 9-11s9 4 8 11c-1-3-2-5-4-6-4 1-8 1-10 0-2 1-3 3-3 6Z" fill="#3A2A2F"/>'
      : '<path d="M8 41c1-9 7-12 16-12s15 3 16 12a24 24 0 0 1-32 0Z" fill="#7A1F3D"/><path d="M24 7c-8 0-12 6-12 13 0 6 2 11 5 14h14c3-3 5-8 5-14 0-7-4-13-12-13Z" fill="#9B3550"/><ellipse cx="24" cy="20.500" rx="7" ry="8" fill="#F0C9A8"/>'}</svg>`;
    const stars = n => n >= 1 && n <= 5 ? `<i class="stars" role="img" aria-label="${n} من ٥">${'★'.repeat(n)}</i>` : '';
    $('#reviewsBand').hidden = false;
    $('#reviewsList').innerHTML = K.reviews.map(r => `<figure class="review"><blockquote>${esc(r.text)}</blockquote><figcaption>${who(r.g)}<span><b>${esc(r.name)}</b>${stars(r.stars)}${r.bouquet && byId(K.bouquets, r.bouquet) ? ` · <a href="#bouquet-${esc(r.bouquet)}">${esc(byId(K.bouquets, r.bouquet).name)}</a>` : ''}</span></figcaption></figure>`).join('');
  }
  const FIRST = 12, rest = K.bouquets.slice(FIRST), more = $('#moreAll');
  $('#featured').innerHTML = K.bouquets.slice(0, FIRST).map(card).join('');
  more.hidden = !rest.length; more.textContent = `شوفي باقي الباقات (${rest.length.toLocaleString('ar-SA')})`;
  more.onclick = () => { $('#featured').insertAdjacentHTML('beforeend', rest.map(card).join('')); more.hidden = true; $(`#featured .card:nth-child(${FIRST + 1}) a`)?.focus({ preventScroll: true }); }; { const n = $('#allCount'); if (n) n.textContent = K.bouquets.length.toLocaleString('ar-SA') + ' باقة'; }
  renderCampaign(); renderFootTrust();
  if ($('#dabshTeaser')) $('#dabshTeaser').innerHTML = K.dabsh.map(d => `<li>${tones(d)}<b>${esc(d.name)}</b></li>`).join('');
  $('#faqList').innerHTML = KN.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
}

const tones = d => `<span class="tone" aria-hidden="true">${d.palette.map(c => `<i style="background:${esc(c)}"></i>`).join('')}</span>`;
const svgI = paths => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const OCC_IC = {
  love: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  engagement: '<circle cx="12" cy="15" r="5.5"/><path d="M9.5 6 12 9l2.5-3-1-2h-3z"/>',
  birthday: '<path d="M4 20h16v-7H4zM4 16c2 1.5 4-1.5 6 0s4 1.5 6 0 3-1.5 4 0M8 13V10M12 13V10M16 13V10M8 7.5v.5M12 7.5v.5M16 7.5v.5"/>',
  anniversary: '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M12 4l1 2-1 1.5L11 6z"/>',
  newborn: '<path d="M8 10h8l-1 10H9zM10 10V7a2 2 0 0 1 4 0v3M9.5 14h5M9.5 17h5"/>',
  friend: '<circle cx="8.5" cy="8" r="3"/><circle cx="15.5" cy="8" r="3"/><path d="M3 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6M11 15.2c1.2-.8 2.8-1.2 4.5-1.2 3 0 5.5 2.5 5.5 6"/>',
  newhome: '<path d="M4 11 12 4l8 7v9h-5v-5h-6v5H4z"/>',
  success: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
  graduation: '<path d="M2 9.5 12 5l10 4.5L12 14zM6 11.5V16c3 2.5 9 2.5 12 0v-4.5M21 10v5"/>',
  getwell: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>'
};
const TRUST = [
  ['<path d="M7 11V6a2 2 0 0 1 4 0v4M11 9V5a2 2 0 0 1 4 0v5M15 9a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2.5-4a1.8 1.8 0 0 1 3-2L7 13"/>', 'ننسّقها بيدنا في جدة'],
  ['<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 9l9 5 9-5"/>', 'كرت وتغريسة بكلامك'],
  ['<path d="M9 3h6M10 3v3c-3 2-4 5-4 8a6 6 0 0 0 12 0c0-3-1-6-4-8V3"/>', 'تغليف حرير أنيق'],
  ['<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/>', 'تطلبين بسهولة من واتساب']
];

/* ───── الأقسام ───── */
const ICONS = {
  gift: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3-2-5 1"/>',
  dabsh: '<path d="M3 18h18M5 18v-6h14v6M8 12V8h8v4M10 8V5h4v3"/>',
  bride: '<circle cx="12" cy="7" r="3"/><path d="M8 21l2-8h4l2 8zM9 13c-2-1-3-3-3-5"/>',
  moon: '<path d="M15 4a8 8 0 1 0 5 13 6.5 6.5 0 1 1-5-13z"/>',
  box: '<path d="M4 9h16v11H4zM3 6h18v3H3zM12 6v14"/><circle cx="8" cy="14" r="1.5"/><circle cx="16" cy="14" r="1.5"/>',
  cup: '<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h2a2 2 0 0 1 0 4h-2M9 3c0 2 2 2 2 4"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  vase: '<path d="M9 3h6M10 3v3c-3 2-4 5-4 8a6 6 0 0 0 12 0c0-3-1-6-4-8V3"/>',
  crown: '<path d="M4 18h16M5 16 3 7l5 4 4-6 4 6 5-4-2 9z"/>',
  flower: '<circle cx="12" cy="9" r="2"/><path d="M12 5a2.5 2.5 0 0 1 0 0M12 11v10M12 16c2-2 4-2 5-1-1 2-3 2-5 1"/><circle cx="12" cy="5.5" r="2"/><circle cx="15.5" cy="9" r="2"/><circle cx="8.5" cy="9" r="2"/><circle cx="12" cy="12.5" r="2"/>',
  gem: '<path d="M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l3 16M15 4l-3 16"/>',
  car: '<path d="M3 16v-4l2-5h14l2 5v4zM3 16h18M6 16v2M18 16v2"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/>',
  jug: '<path d="M8 4h7l1 3c2 1 3 3 3 6v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6c0-3 1-5 3-6zM16 9h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1M9 13h6"/>'
};
const secCard = s => `<article class="sec">
  <div class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[s.icon] || ICONS.gift}</svg></div>
  <h3>${esc(s.name)}</h3><p class="small muted">${esc(s.note)}</p>
  ${s.go ? `<a class="btn ghost" href="${esc(s.go)}">تصفّحي</a>` : `<button type="button" class="btn ghost" data-wa-sec="${esc(s.id)}"><svg width="18" height="18"><use href="#i-wa"/></svg>اطلبي عبر واتساب</button>`}
 </article>`;
function renderSections() { $('#sectionsGrid').innerHTML = K.sections.map(secCard).join(''); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-wa-sec]'); if (!b) return;
  const s = byId(K.sections, b.dataset.waSec);
  const msg = `السلام عليكم، أبي أطلب من قسم «${s.name}» في ${C.STORE_NAME} 🌷`;
  if (WA.ready()) window.open(WA.link(msg), '_blank', 'noopener') || (location.href = WA.link(msg));
  else toast('التواصل عبر واتساب بيتفعّل قريبًا 🌷');
});

/* ───── الكتالوج مع التصفية ───── */
const filt = { occ: 'all', col: 'all', bud: 'all', for: 'all', sort: 'new' };
const FT = {
  occ: (b, v) => v === 'all' || b.occasions.includes(v),
  col: (b, v) => v === 'all' || b.palette === v,
  bud: (b, v) => { if (v === 'all') return true; const bud = byId(K.budgets, v), prev = K.budgets[K.budgets.indexOf(bud) - 1]; return !!bud && b.price != null && b.price <= bud.max && b.price > (prev ? prev.max : 0); },
  for: (b, v) => forMatch(b, v)
};
const passAll = (b, skip) => Object.keys(FT).every(k => k === skip || FT[k](b, filt[k]));
function chips(el, list, key) {
  const base = K.bouquets.filter(b => passAll(b, key));
  el.innerHTML = [{ id: 'all', label: 'الكل' }, ...list].map(o => {
    const n = o.id === 'all' ? base.length : base.filter(b => FT[key](b, o.id)).length, on = filt[key] === o.id;
    return `<button type="button" class="chip" data-k="${key}" data-v="${esc(o.id)}" aria-pressed="${on}" ${!n && !on ? 'disabled' : ''}>${key === 'occ' ? `<svg class="c-ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${OCC_IC[o.id] || ICONS.flower}</svg>` : ''}${esc(o.label)} <span class="cn">${n.toLocaleString('ar-SA')}</span></button>`;
  }).join('');
}
function renderShop() {
  chips($('#fOcc'), K.occasions, 'occ'); chips($('#fCol'), K.palettes, 'col'); chips($('#fBud'), K.budgets, 'bud'); chips($('#fFor'), K.recipients || [], 'for');
  $('#fBudBox').hidden = !HAS_PRICES; $('#sortBox').hidden = !HAS_PRICES;
  const items = K.bouquets.filter(b => passAll(b));
  if (filt.sort !== 'new' && HAS_PRICES) items.sort((a, b) => a.price == null ? 1 : b.price == null ? -1 : (filt.sort === 'asc' ? a.price - b.price : b.price - a.price));
  $('#fSort').value = filt.sort;
  const extra = (filt.col !== 'all') + (filt.bud !== 'all') + (filt.for !== 'all');
  $('#fMoreN').textContent = extra ? `(${extra.toLocaleString('ar-SA')})` : '';
  const r = byId(K.recipients || [], filt.for), fc = $('#fForChip');
  fc.hidden = !r; fc.innerHTML = r ? `<button type="button" class="chip on" data-k="for" data-v="all" aria-label="شيلي فلتر: الهدية لـ ${esc(r.label)}">الهدية لـ ${esc(r.label)} <span aria-hidden="true">×</span></button>` : '';
  const n = items.length.toLocaleString('ar-SA');
  $('#resultCount').textContent = n + ' باقة'; $('#fShow').textContent = `اعرضي النتائج (${n})`;
  $('#shopGrid').innerHTML = items.length ? items.map(card).join('')
    : `<div class="empty"><p>ما فيه باقة بهالاختيارات حاليًا.</p><a class="btn" href="#custom">نسّقي باقة على ذوقك</a></div>`;
}
document.addEventListener('click', e => {
  const c = e.target.closest('.chip[data-k]'); if (!c || c.disabled) return;
  const k = c.dataset.k, v = c.dataset.v, inSheet = !!c.closest('#fSheet');
  filt[k] = filt[k] === v && v !== 'all' ? 'all' : v; renderShop(); syncShopHash();
  if (inSheet) $(`#fSheet .chip[data-k="${k}"][data-v="${CSS.escape(v)}"]`)?.focus();
});
function syncShopHash() {
  const parts = ['occ', 'for', 'col', 'bud'].filter(k => filt[k] !== 'all').map(k => `${k}-${filt[k]}`);
  try { history.replaceState(null, '', '#' + ['shop', ...parts].join('/')); } catch (e) { }
}
$('#fSort').addEventListener('change', e => { filt.sort = e.target.value; renderShop(); });

/* ───── صفحة الباقة + نموذج الطلب ───── */
const AREA = KN.area;
function areaNote(d, noAddr) {
  if (noAddr) return `<p class="an">نتأكد من حي المستلم قبل التجهيز. حاليًا نوصل <b>${esc(AREA.now)}</b>.</p>`;
  const s = AREA.status(d);
  if (s === 'yes') return `<p class="an ok">إيه نوصل ${esc(AREA.find(d))} 🌷</p>`;
  if (s !== 'soon') return `<p class="an">نوصل حاليًا <b>${esc(AREA.now)}</b>، وباقي الأحياء شويات ونجيكم.</p>`;
  const n = AREA.find(d), ask = WA.ready() ? ` <a href="${esc(WA.link(`السلام عليكم، بلّغوني لما توصلون حي ${n} 🌷`))}" target="_blank" rel="noopener">بلّغوني لما توصلون حيّي</a>` : '';
  return `<p class="an soon"><b>${esc(n)}: شويات ونجيكم 🌷</b> حاليًا نوصل ${esc(AREA.now)} بس.${ask}</p>`;
}
/* قائمة الأحياء: تطلع كلها أول ما تضغطين، وتتصفّى وأنتِ تكتبين */
const cbBox = i => i.parentElement.querySelector('.cb-l');
function cbDraw(i, all) {
  const l = cbBox(i), r = AREA.search(all ? '' : i.value);
  l.innerHTML = r.length ? r.map((d, n) => `<li role="option" id="${i.id}O${n}" data-d="${esc(d)}" aria-selected="false"${AREA.isOn(d) ? ' class="on"' : ''}><span>${esc(d)}</span><small>${AREA.isOn(d) ? 'نوصله الحين' : 'شويات ونجيكم'}</small></li>`).join('')
    : '<li class="none" aria-disabled="true">ما لقينا هالحي، جرّبي كتابة ثانية</li>';
  l.hidden = false; l.scrollTop = 0; i.setAttribute('aria-expanded', 'true'); i.removeAttribute('aria-activedescendant');
}
function cbClose(i) { cbBox(i).hidden = true; i.setAttribute('aria-expanded', 'false'); i.removeAttribute('aria-activedescendant'); }
function cbPick(i, d) { i.value = d; i.dispatchEvent(new Event('input', { bubbles: true })); cbClose(i); }
const isCb = t => t.matches?.('.cb input');
const noteUpd = f => { const n = $('.area-note', f); if (n) n.innerHTML = areaNote(f.elements.district.value, f.elements.noAddr?.checked); };
document.addEventListener('focusin', e => { if (isCb(e.target)) cbDraw(e.target, true); });
document.addEventListener('focusout', e => { if (isCb(e.target)) cbClose(e.target); });
document.addEventListener('mousedown', e => { if (e.target.closest('.cb-l')) e.preventDefault(); });
document.addEventListener('click', e => {
  const o = e.target.closest('.cb-l [data-d]');
  if (o) cbPick(o.closest('.cb').querySelector('input'), o.dataset.d); else if (isCb(e.target) && cbBox(e.target).hidden) cbDraw(e.target, true);
});
document.addEventListener('input', e => { if (isCb(e.target)) cbDraw(e.target); if (isCb(e.target) || e.target.name === 'noAddr') noteUpd(e.target.form); });
document.addEventListener('keydown', e => {
  const i = e.target; if (!isCb(i)) return;
  const l = cbBox(i), os = $$('[data-d]', l), cur = os.findIndex(o => o.getAttribute('aria-selected') === 'true');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (l.hidden) return cbDraw(i, true); if (!os.length) return;
    const n = e.key === 'ArrowDown' ? (cur + 1) % os.length : (cur <= 0 ? os.length : cur) - 1;
    os.forEach((o, k) => o.setAttribute('aria-selected', k === n)); os[n].scrollIntoView({ block: 'nearest' }); i.setAttribute('aria-activedescendant', os[n].id);
  } else if (e.key === 'Enter' && !l.hidden && cur > -1) { e.preventDefault(); cbPick(i, os[cur].dataset.d); } else if (e.key === 'Escape' && !l.hidden) { e.preventDefault(); cbClose(i); }
});
function deliveryFields(prefix, st = {}) {
  const d = KN.delivery;
  if (!st.date && getDate()) st.date = getDate();
  return `
  <div class="two">
   <div class="f"><label class="req" for="${prefix}Name">اسمك</label><input id="${prefix}Name" name="name" autocomplete="name" value="${esc(st.name)}" required><span class="err"></span></div>
   <div class="f"><label for="${prefix}To">اسم المستلم <span class="hint">(اختياري)</span></label><input id="${prefix}To" name="to" value="${esc(st.to)}"></div>
  </div>
  <div class="two">
   <div class="f"><label class="req" for="${prefix}City">المدينة</label><select id="${prefix}City" name="city" required>${d.cities.map(c => `<option ${st.city === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
   <div class="f dist"><label class="req" for="${prefix}Dist">الحي</label><div class="cb"><input id="${prefix}Dist" name="district" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${prefix}DistL" autocomplete="off" placeholder="اختاري حيّك أو اكتبيه" value="${esc(st.district)}" required><ul class="cb-l" id="${prefix}DistL" role="listbox" aria-label="أحياء جدة" hidden></ul></div><span class="err"></span></div>
  </div>
  <div class="area-note" aria-live="polite">${areaNote(st.district, st.noAddr)}</div>
  ${C.NO_ADDRESS_DELIVERY ? `<div class="f noaddr"><div class="addon"><input type="checkbox" id="${prefix}NoAddr" name="noAddr" value="1" ${st.noAddr ? 'checked' : ''}><label for="${prefix}NoAddr">ما أعرف العنوان، تواصلوا مع المستلم</label></div>
   <label for="${prefix}ToPhone" class="hint">جوال المستلم</label><input id="${prefix}ToPhone" name="toPhone" type="tel" inputmode="tel" autocomplete="off" value="${esc(st.toPhone)}" placeholder="05xxxxxxxx"></div>` : ''}
  <div class="two">
   <div class="f"><label class="req" for="${prefix}Date">تاريخ الاستلام</label><input type="date" id="${prefix}Date" name="date" min="${todayISO()}" value="${esc(st.date)}" data-day="${prefix}Day" required><span class="hint" id="${prefix}Day">${st.date ? 'اليوم: ' + esc(dayName(st.date)) : ''}</span><span class="err"></span></div>
   <div class="f"><label class="req" for="${prefix}Time">ساعة الاستلام</label><input type="time" id="${prefix}Time" name="time" step="900" value="${esc(st.time)}" required><span class="err"></span></div>
  </div>
  <div class="f"><span class="lbl" id="${prefix}FromL">اسمك في الهدية</span><div class="radios" role="radiogroup" aria-labelledby="${prefix}FromL">
   <input type="radio" id="${prefix}F1" name="from" value="يظهر" ${st.from !== 'مخفي' ? 'checked' : ''}><label for="${prefix}F1">يظهر للمستلم</label>
   <input type="radio" id="${prefix}F2" name="from" value="مخفي" ${st.from === 'مخفي' ? 'checked' : ''}><label for="${prefix}F2">مخفي (هدية من مجهول)</label></div></div>`;
}
function addonsFields(prefix, st = {}) {
  const ad = K.addons;
  return `<fieldset class="addons"><legend>كمّلي هديتك <span class="hint">(اختياري)</span></legend>
   ${(ad.extras || []).map(x => `<div class="addon"><input type="checkbox" id="${prefix}X${esc(x.id)}" name="x_${esc(x.id)}" value="1" ${st['x_' + x.id] ? 'checked' : ''}><label for="${prefix}X${esc(x.id)}">${esc(x.label)}${x.price ? ` <b class="ad-p">+ ${money(x.price)}</b>` : ''}</label>${x.field ? `<input name="xt_${esc(x.id)}" maxlength="40" value="${esc(st['xt_' + x.id])}" placeholder="${esc(x.field)}" aria-label="${esc(x.label)}: ${esc(x.field)}"><span class="err"></span>` : ''}</div>`).join('')}
   <div class="addon"><input type="checkbox" id="${prefix}AddPick" name="addPick" value="1" ${st.addPick ? 'checked' : ''}><label for="${prefix}AddPick">تغريسة بعبارة</label>
    <select name="pick" aria-label="عبارة التغريسة">${ad.picks.map(p => `<option ${st.pick === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></div>
   <div class="addon"><input type="checkbox" id="${prefix}AddCard" name="addCard" value="1" ${st.addCard ? 'checked' : ''}><label for="${prefix}AddCard">كرت مناسبة مطبوع</label>
    <select name="cardType" aria-label="نوع الكرت">${ad.cards.map(p => `<option ${st.cardType === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></div>
   <div class="addon"><input type="checkbox" id="${prefix}AddVoucher" name="addVoucher" value="1" ${st.addVoucher ? 'checked' : ''}><label for="${prefix}AddVoucher">قسيمة هدايا</label>
    <input name="voucher" inputmode="numeric" maxlength="6" value="${esc(st.voucher)}" placeholder="القيمة بالريال" aria-label="قيمة قسيمة الهدايا"><span class="err"></span></div>
   ${C.VIDEO_QR_MESSAGE ? `<div class="addon"><input type="checkbox" id="${prefix}AddVideo" name="addVideo" value="1" ${st.addVideo ? 'checked' : ''}><label for="${prefix}AddVideo">رسالة فيديو أو صوت برمز QR على الكرت</label><span class="hint">ترسلين المقطع لنا على واتساب</span></div>` : ''}
  </fieldset>`;
}
const addonsList = s => [...(K.addons.extras || []).filter(x => s['x_' + x.id]).map(x => x.label + (s['xt_' + x.id] ? `: «${s['xt_' + x.id]}»` : '') + (x.price ? ` (${money(x.price)})` : '')), s.addPick && `تغريسة: ${s.pick}`, s.addCard && `كرت مناسبة: ${s.cardType}`, s.addVoucher && `قسيمة هدايا${s.voucher ? ` بقيمة ${s.voucher} ${C.CURRENCY}` : ''}`,
  C.VIDEO_QR_MESSAGE && s.addVideo && 'رسالة فيديو/صوت برمز QR على الكرت (بأرسل المقطع هنا في المحادثة)'].filter(Boolean);
/* يجمع الطلب للدفع: المبلغ نهائي (exact) فقط لما يكون كل سعر معروف */
const pickedExtras = s => (K.addons.extras || []).filter(x => s['x_' + x.id]);
const addonsSum = s => pickedExtras(s).reduce((a, x) => a + (x.price || 0), 0);
function orderOf(lines, s) {
  const bq = lines.map(l => [byId(K.bouquets, l.id), l.qty || 1]), ex = pickedExtras(s);
  return { items: lines.map(l => ({ id: l.id, qty: l.qty || 1 })), addons: ex.map(x => ({ id: x.id, text: s['xt_' + x.id] || '' })),
    total: bq.reduce((a, [b, q]) => a + (b.price || 0) * q, 0) + addonsSum(s), exact: bq.every(([b]) => exactPrice(b)) && ex.every(x => x.price) && !s.addVoucher, extrasText: addonsList(s).join(' · '), state: s };
}
const totalTxt = o => o.exact ? money(o.total) : o.total ? `من ${money(o.total)}، والنهائي يتأكد معك` : 'يتأكد معك على واتساب';
const msgChips = (occIds, target) => {
  const list = [...new Set(occIds.flatMap(o => (K.cardMessages || {})[o] || []))].slice(0, 4);
  return list.length ? `<div class="msg-chips" role="group" aria-label="عبارات جاهزة للبطاقة"><span class="hint">عبارات جاهزة:</span>${list.map(m => `<button type="button" class="chip sm" data-msg="${esc(m)}" data-target="${target}">${esc(m)}</button>`).join('')}</div>` : '';
};
const addrTxt = s => s.noAddr ? `${s.city} — ما أعرف العنوان، تواصلوا مع المستلم${s.toPhone ? ' (جواله: ' + s.toPhone + ')' : ''}` : `${s.city} — ${s.district}`;
const whenTxt = s => `${niceDate(s.date)} — الساعة ${timeTxt(s.time)}`;
const fromTxt = s => s.from === 'مخفي' ? 'مخفي (هدية من مجهول)' : 'يظهر للمستلم';
document.addEventListener('input', e => {
  const t = e.target; if (!t.matches('input[type=date][data-day]')) return;
  const h = document.getElementById(t.dataset.day); if (h) h.textContent = t.value ? 'اليوم: ' + dayName(t.value) : '';
  if (t.value && t.value >= todayISO()) setDate(t.value);
});
document.addEventListener('input', e => { const x = e.target; if (x.getAttribute?.('aria-invalid') && x.value.trim()) { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); const r = x.closest('.f')?.querySelector('.err'); if (r) r.textContent = ''; } });
function readForm(f) { const o = {}; new FormData(f).forEach((v, k) => o[k] = String(v).trim()); $$('input[type=checkbox][name]', f).forEach(c => { if (!(c.name in o)) o[c.name] = ''; }); if (o.voucher) o.voucher = latin(o.voucher); return o; }
const latin = t => String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
/* التاريخ والوقت والإضافات: فحص واحد لكل النماذج. يرجع [الخانة، الرسالة] */
function badFields(f) {
  const out = [], el = f.elements, d = el.date, t = el.time;
  if (d?.value && d.min) { // نموذج التذكير ما له min، فيقبل تاريخ قديم مثل تاريخ الميلاد
    if (d.value < todayISO()) out.push([d, 'اختاري تاريخ من اليوم وطالع']);
    else if (t?.value && t.type === 'time') {
      const fri = new Date(d.value + 'T12:00').getDay() === 5, [a, b] = C.OPEN_HOURS[fri ? 'friday' : 'daily'], n = nowKSA();
      const now = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
      const h12 = x => { const [h, m] = x.split(':').map(Number); return (h % 12 || 12).toLocaleString('ar-SA') + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' صباحًا' : h < 15 ? ' ظهرًا' : h < 18 ? ' عصرًا' : ' مساءً'); };
      if (t.value < a || t.value > b) out.push([t, `${fri ? 'الجمعة نستقبل' : 'نستقبل'} من ${h12(a)} إلى ${h12(b)}`]);
      else if (d.value === todayISO() && t.value <= now) out.push([t, 'هالوقت فات اليوم، اختاري وقت بعده أو يوم ثاني']);
    }
  }
  (K.addons.extras || []).forEach(x => { if (x.field && el['x_' + x.id]?.checked && !el['xt_' + x.id].value.trim()) out.push([el['xt_' + x.id], x.field]); });
  if (el.addVoucher?.checked && !/^[1-9]\d*$/.test(latin(el.voucher.value.trim()))) out.push([el.voucher, 'اكتبي القيمة بالأرقام، مثل 200']);
  return out;
}
function validate(f, rules) {
  let ok = true;
  $$('.err', f).forEach(e => e.textContent = ''); $$('[aria-invalid]', f).forEach(x => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
  rules.forEach(([name, msg]) => {
    if (name === 'district' && f.elements.noAddr?.checked) return;
    const els = f.elements[name]; const v = els && (els.value ?? '');
    if (!String(v).trim()) {
      ok = false;
      const err = $(`.err[data-for="${name}"]`, f) || (els.closest ? els.closest('.f')?.querySelector('.err') : null) || (els[0] && els[0].closest('.f').querySelector('.err'));
      if (err) {
        err.textContent = msg; const x = els.closest ? els : els[0];
        err.id = err.id || (x.id || f.id + '-' + name) + '-err'; x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', err.id);
      }
    }
  });
  const di = f.elements.district;
  if (di && di.value.trim() && !f.elements.noAddr?.checked) { // ما نستقبل طلب لحي ما نوصله
    const s = AREA.status(di.value);
    if (s !== 'yes') {
      const er = di.closest('.f').querySelector('.err'); ok = false;
      er.textContent = { soon: 'ما نوصل هالحي للحين', which: 'أبحر الشمالية أو الجنوبية؟ اختاري من القائمة', unknown: 'اختاري حيّك من القائمة' }[s];
      er.id = di.id + '-err'; di.setAttribute('aria-invalid', 'true'); di.setAttribute('aria-describedby', er.id);
    }
  }
  badFields(f).forEach(([x, msg]) => {
    const er = x.closest('.addon,.f').querySelector('.err'); ok = false; er.textContent = msg;
    er.id = (x.id || f.id + '-' + x.name) + '-err'; x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', er.id);
  });
  if (!ok) { const first = $$('.err', f).find(e => e.textContent), ad = first?.closest('.addon'); (ad ? $('input:not([type=checkbox])', ad) : first?.closest('.f')?.querySelector('input,select,textarea'))?.focus(); }
  return ok;
}

let orderState = {};
function renderBouquet(id) {
  const b = byId(K.bouquets, id), el = $('#bouquetPage');
  if (!b) { el.innerHTML = `<div class="empty"><p>ما لقينا هالباقة.</p><a class="btn" href="#shop">رجوع للباقات</a></div>`; return; }
  if (orderState.id !== id) orderState = applyGift({ id, qty: 1 });
  el.innerHTML = `<a class="back" href="#shop">→ كل الباقات</a>
  <div class="split bqp">
   <div class="bqp-t">
    <div class="title-row"><h1 style="margin-bottom:6px">${esc(b.name)}</h1><button type="button" class="share" id="bShare" aria-label="شاركي الباقة"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg></button>${favBtn(b, 'fav big')}</div>
    ${b.badge ? `<span class="bdg">${esc(b.badge)}</span>` : ''}
   </div>
   <div class="bqp-g">${gallery(b)}</div>
   <div class="bqp-d">
    ${K.demo && !b.real ? '<p class="demo">الصورة توضيحية، ونأكد لك السعر على الواتساب</p>' : ''}
    <div class="buybox">
     <div class="buy-top">${b.price == null ? priceUI(b) : `<span class="price" id="bbPrice">${lineTotal(b, orderState.qty)}</span>`}${qtyCtl('', orderState.qty)}</div>
     <div class="buy-btns">
      <button type="button" class="btn" id="bbAdd"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2"/></svg>أضيفي للسلة</button>
      <button type="button" class="btn ghost" id="bbNow">اطلبي الآن</button>

     </div>
     ${PAY.strip()}
    </div>
    <div class="acc">
     <details open><summary>وصف الباقة</summary><div class="acc-b"><p>${esc(b.desc)}</p>
      ${(b.images || []).some(i => i.kind === 'ai' || i.kind === 'ai-edit') ? '<p class="hint">الصورة للتوضيح، ونجهّز باقتك بنفس الورد والألوان.</p>' : ''}
      <p class="small muted">الألوان: ${esc(pal(b.palette).label)} · الحجم: ${esc(byId(K.sizes, b.size)?.label)} · ${b.wrap === 'vase' || b.wrapLabel ? '' : 'التغليف: '}${esc(b.wrapLabel || wrapOf(b.wrap).label)}</p></div></details>
     ${(b.contents || []).length ? `<details><summary>مكونات الباقة</summary><div class="acc-b"><ul class="contents">${b.contents.map(c => `<li><span>${esc(c.flower)}</span><b>${c.count ? c.count.toLocaleString('ar-SA') : 'العدد يتأكد معك'}</b></li>`).join('')}</ul></div></details>` : ''}
     ${b.artificial || !(KN.care || []).length ? '' : `<details><summary>العناية بالورد</summary><div class="acc-b"><ul class="care">${KN.care.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></details>`}
     ${b.code || b.dims ? `<details><summary>${b.dims ? 'مقاس المركن ورقم الباقة' : 'رقم الباقة'}</summary><div class="acc-b">
      ${b.dims ? `<p class="small">مقاس المركن (الطول × العرض): <b>${esc(b.dims)}</b></p>` : ''}
      ${b.code ? `<p class="small code-row">رقم الباقة: <b dir="ltr">${esc(b.code)}</b> <button type="button" class="link" id="bCopy">انسخي الرقم</button></p><p class="hint">اذكري الرقم لو تواصلتي معنا عشان نعرف الباقة على طول.</p>` : ''}</div></details>` : ''}
    </div>
    <h2 style="font-size:20px;margin-top:18px" id="orderHead">تفاصيل الاستلام</h2>
    <form id="orderForm" novalidate>
     ${deliveryFields('o', orderState)}
     ${addonsFields('o', orderState)}
     <div class="f"><label for="oCard">نص بطاقة الإهداء <span class="hint">(اختياري)</span></label>
      <textarea id="oCard" name="card" maxlength="250" placeholder="مثال: كل عام وأنتِ أجمل ما في أيامي 🌷">${esc(orderState.card)}</textarea>
      ${msgChips(b.occasions.slice(0, 2), 'oCard')}
      <span class="hint"><span id="oCardN">٠</span>/٢٥٠ — نطبعها بخط مرتب على بطاقة مجانية</span></div>
     <div class="card-preview" id="oCardPrev" hidden></div>
     <div class="f"><label for="oNotes">ملاحظات <span class="hint">(اختياري)</span></label><input id="oNotes" name="notes" value="${esc(orderState.notes)}" placeholder="مثل: اتصلوا قبل الوصول"></div>
     <button class="btn" style="width:100%">راجعي الطلب</button>
    </form>
    <div id="orderSummary"></div>
   </div>
  </div>`;
  el.insertAdjacentHTML('beforeend', `<div class="buybar" id="buyBar" hidden><b>${esc(b.name)}</b><button type="button" class="btn" data-add="${esc(b.id)}">أضيفي للسلة</button><button type="button" class="btn ghost" id="barNow">اطلبي الآن</button></div>`);
  $('#barNow').addEventListener('click', () => $('#bbNow').click());
  const sim = similar(b);
  if (sim.length) el.insertAdjacentHTML('beforeend', `<div class="similar"><h2>باقات قريبة من ذوقك</h2><div class="grid">${sim.map(card).join('')}</div></div>`);
  $('#bShare').addEventListener('click', () => shareBouquet(b));
  $('#bCopy')?.addEventListener('click', () => copyText(b.code, 'انسخ رقم الباقة'));
  $$('.th', el).forEach(t => t.addEventListener('click', () => {
    const im = b.images[+t.dataset.i], big = $('.big-ph', el);
    $('img', big).src = im.src; const k = $('.kind', big); if (k) k.textContent = kindLabel(im.kind);
    $$('.th', el).forEach(x => x.setAttribute('aria-pressed', x === t));
  }));
  $('.buybox', el).addEventListener('click', e => {
    const q = e.target.closest('[data-q]'); if (!q) return;
    orderState.qty = Math.max(1, Math.min(20, (orderState.qty || 1) + +q.dataset.q));
    $('.buybox output', el).textContent = orderState.qty.toLocaleString('ar-SA'); if (b.price != null) $('#bbPrice').textContent = lineTotal(b, orderState.qty);
  });
  $('#bbAdd').addEventListener('click', e => { flyToCart(e.currentTarget); addToCart(b.id, orderState.qty || 1); });
  $('#bbNow').addEventListener('click', () => { $('#orderHead').scrollIntoView({ behavior: 'smooth' }); $('#oName').focus({ preventScroll: true }); });
  const f = $('#orderForm'), ta = $('#oCard');
  const upd = () => { $('#oCardN').textContent = ta.value.length.toLocaleString('ar-SA'); const p = $('#oCardPrev'); p.hidden = !ta.value.trim(); p.textContent = ta.value; };
  ta.addEventListener('input', upd); upd();
  f.addEventListener('input', () => Object.assign(orderState, readForm(f)));
  f.addEventListener('submit', e => {
    e.preventDefault(); Object.assign(orderState, readForm(f));
    if (!validate(f, [['name', 'اكتبي اسمك'], ['district', 'اكتبي الحي'], ['date', 'اختاري التاريخ'], ['time', 'اختاري الساعة']])) return;
    showOrderSummary(b);
  });
}
function bouquetMessage(b, s) {
  return [`*طلب باقة — ${C.STORE_NAME}* 🌷`, '',
  `الباقة: ${b.name}${b.code ? ' (' + b.code + ')' : ''}`, `الكمية: ${s.qty || 1}`, `السعر المعروض: ${lineTotal(b, s.qty || 1)}`,
  `الاسم: ${s.name}`, s.to ? `المستلم: ${s.to}` : null,
  `المدينة والحي: ${addrTxt(s)}`,
  `موعد الاستلام: ${whenTxt(s)}`, `اسم المهدي: ${fromTxt(s)}`,
  ...(addonsList(s).length ? ['الإضافات: ' + addonsList(s).join(' · ')] : []), `المجموع: ${totalTxt(orderOf([{ id: b.id, qty: s.qty }], s))}`,
  s.card ? `\nنص البطاقة:\n«${s.card}»` : 'نص البطاقة: بدون',
  s.notes ? `ملاحظات: ${s.notes}` : null, '',
  'أرجو تأكيد التوفر والموعد.'].filter(x => x !== null).join('\n');
}
function summaryBox(target, rows, cardText, msg, editFn, label, order) {
  const box = document.createElement('div'); box.className = 'summary'; box.tabIndex = -1;
  box.innerHTML = `<h3>ملخص طلبك</h3><dl>${rows.filter(r => r[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
   ${cardText ? `<div class="lbl" style="margin-bottom:4px">بطاقة الإهداء</div><div class="card-preview"></div>` : ''}
   <p class="notice">بعد ما توصلنا رسالتك، يراجع فريق المتجر الطلب ويأكد لك التوفر والموعد والسعر النهائي.</p>`;
  if (cardText) $('.card-preview', box).textContent = cardText;
  const pre = document.createElement('details'); pre.innerHTML = '<summary>نص الرسالة اللي بتنرسل</summary><pre style="white-space:pre-wrap;padding:0 18px 16px;margin:0;font:14px/1.7 var(--body)"></pre>'; pre.style.marginTop = '12px';
  let acts = document.createElement('div'); box.append(acts);
  const drawActs = method => { // رسالة الواتساب تتحدث مع طريقة الدفع المختارة
    const full = order ? PAY.compose(msg, method) : msg, n = WA.actions(full, order ? PAY.sendLabel(method) : label);
    const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'btn ghost'; edit.textContent = 'تعديل الطلب';
    edit.addEventListener('click', editFn); n.insertBefore(edit, n.children[1] || null);
    acts.replaceWith(n); acts = n; $('pre', pre).textContent = WA.mark(full);
  };
  drawActs('');
  if (order) { const p = PAY.section(order, drawActs); acts.before(p); const st = PAY.sallaStep(order, box); if (st) acts.after(st); } // section يعيد رسم acts، فنجهّزه قبل
  const dateRow = rows.find(r => r[0] === 'موعد الاستلام' || r[0] === 'تاريخ المناسبة');
  const iso = (target.closest('section')?.querySelector('input[type=date]') || {}).value;
  if (dateRow && iso) {
    const rb = document.createElement('button'); rb.type = 'button'; rb.className = 'btn ghost rem-again';
    rb.textContent = '📅 ذكّريني بهالمناسبة السنة الجاية';
    const who = (rows.find(r => r[0] === 'المستلم') || [])[1] || '';
    rb.addEventListener('click', () => downloadICS({ who: who || 'هدية حراير', occ: 'مناسبة', date: iso }));
    box.append(rb);
  }
  box.append(pre);
  target.replaceChildren(box); box.focus(); box.scrollIntoView({ block: 'start' });
}
function showOrderSummary(b) {
  const s = orderState, f = $('#orderForm'), o = orderOf([{ id: b.id, qty: s.qty }], s);
  f.hidden = true;
  summaryBox($('#orderSummary'), [['الباقة', b.name], ['الكمية', String(s.qty || 1)], ['السعر', lineTotal(b, s.qty || 1)], ['الاسم', s.name], ['المستلم', s.to], ['المدينة والحي', addrTxt(s)], ['موعد الاستلام', whenTxt(s)], ['اسم المهدي', fromTxt(s)], ['الإضافات', addonsList(s).join(' · ')], ['المجموع', totalTxt(o)], ['ملاحظات', s.notes]],
    s.card, bouquetMessage(b, s), () => { $('#orderSummary').innerHTML = ''; f.hidden = false; $('#oName').focus(); }, '', o);
}

/* ───── صفحة السلة ───── */
const cartState = {};
function renderCart() {
  const el = $('#cartBox'); applyGift(cartState);
  if (!cart.length) { el.innerHTML = `<div class="empty"><p>سلتك فاضية.</p><a class="btn" href="#shop">تصفحي الباقات</a></div>`; return; }
  const priced = cart.every(i => exactPrice(byId(K.bouquets, i.id)));
  const total = cart.reduce((a, i) => a + (byId(K.bouquets, i.id).price || 0) * i.qty, 0);
  el.innerHTML = `<ul class="cart-list">${cart.map(i => { const b = byId(K.bouquets, i.id); return `<li>
    <a class="cl-ph" href="#bouquet-${esc(b.id)}">${photo(b, 'ph')}</a>
    <div class="cl-bd"><b>${esc(b.name)}</b><span class="${b.price == null ? 'small muted' : 'price'}">${b.price == null ? 'السعر يتأكد معك بالواتساب' : lineTotal(b, i.qty)}</span>${qtyCtl(b.id, i.qty)}</div>
    <button type="button" class="cl-x" data-rm="${esc(b.id)}" aria-label="شيلي ${esc(b.name)} من السلة">×</button></li>`; }).join('')}</ul>
   <p class="cart-total">المجموع: <b>${priced ? money(total) : 'يتأكد معك بالواتساب'}</b></p>
   <h2 style="font-size:20px">تفاصيل الاستلام</h2>
   <form id="cartForm" novalidate>${deliveryFields('k', cartState)}${addonsFields('k', cartState)}
    <div class="f"><label for="kCard">نص بطاقة الإهداء <span class="hint">(اختياري)</span></label><textarea id="kCard" name="card" maxlength="250">${esc(cartState.card)}</textarea>${msgChips(['friend', 'birthday', 'love'], 'kCard')}</div>
    <div class="f"><label for="kNotes">ملاحظات <span class="hint">(اختياري)</span></label><input id="kNotes" name="notes" value="${esc(cartState.notes)}"></div>
    <button class="btn" style="width:100%">راجعي الطلب</button></form><div id="cartSummary"></div>`;
  const f = $('#cartForm');
  f.addEventListener('input', () => Object.assign(cartState, readForm(f)));
  f.addEventListener('submit', e => {
    e.preventDefault(); Object.assign(cartState, readForm(f));
    if (!validate(f, [['name', 'اكتبي اسمك'], ['district', 'اكتبي الحي'], ['date', 'اختاري التاريخ'], ['time', 'اختاري الساعة']])) return;
    const s = cartState, o = orderOf(cart, s), items = cart.map(i => { const b = byId(K.bouquets, i.id); return `${b.name}${b.code ? ' (' + b.code + ')' : ''} × ${i.qty} — ${lineTotal(b, i.qty)}`; });
    const msg = [`*طلب من السلة — ${C.STORE_NAME}* 🌷`, '', ...items.map(x => '• ' + x), `المجموع: ${totalTxt(o)}`, '',
      `الاسم: ${s.name}`, s.to ? `المستلم: ${s.to}` : null, `المدينة والحي: ${addrTxt(s)}`, `موعد الاستلام: ${whenTxt(s)}`, `اسم المهدي: ${fromTxt(s)}`,
      ...(addonsList(s).length ? ['الإضافات: ' + addonsList(s).join(' · ')] : []), s.card ? `\nنص البطاقة:\n«${s.card}»` : null, s.notes ? `ملاحظات: ${s.notes}` : null, '',
      'أرجو تأكيد التوفر والموعد.'].filter(x => x !== null).join('\n');
    f.hidden = true;
    summaryBox($('#cartSummary'), [['الباقات', items.join(' ، ')], ['المجموع', totalTxt(o)], ['الاسم', s.name], ['المستلم', s.to], ['المدينة والحي', addrTxt(s)],
      ['موعد الاستلام', whenTxt(s)], ['اسم المهدي', fromTxt(s)], ['الإضافات', addonsList(s).join(' · ')], ['ملاحظات', s.notes]], s.card, msg, () => { $('#cartSummary').innerHTML = ''; f.hidden = false; $('#kName').focus(); }, '', o);
  });
}
document.addEventListener('click', e => {
  const q = e.target.closest('.cart-list [data-q]'), rm = e.target.closest('[data-rm]');
  if (q) { const it = cart.find(i => i.id === q.dataset.id); it.qty = Math.max(1, Math.min(20, it.qty + +q.dataset.q)); saveCart(); renderCart(); }
  if (rm) { cart = cart.filter(i => i.id !== rm.dataset.rm); saveCart(); renderCart(); toast('انشالت من السلة'); }
});

/* ───── البحث ───── */
const norm = t => String(t || '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
function doSearch() {
  const q = norm($('#q').value.trim()), out = $('#qResults');
  if (!q) { out.innerHTML = `<p class="muted">اكتبي اسم باقة أو مناسبة أو لون، مثل: تخرج، فوشي، سلامة، مسكة</p>`; return; }
  const bs2 = K.bouquets.filter(b => hit(bqText(b), q));
  const ss = K.sections.filter(x => hit(x.name + ' ' + x.note, q));
  out.innerHTML = (bs2.length ? `<h2 style="font-size:20px">الباقات</h2><div class="grid">${bs2.map(card).join('')}</div>` : '')
    + (ss.length ? `<h2 style="font-size:20px;margin-top:20px">الأقسام</h2><div class="secs">${ss.map(secCard).join('')}</div>` : '')
    || `<div class="empty"><p>ما لقينا شي بهالكلمة.</p><a class="btn" href="#custom">نسّقي باقتك</a>${WA.ready() ? ` <a class="btn ghost" href="${esc(WA.link('السلام عليكم، أدور على: ' + $('#q').value.trim()))}" target="_blank" rel="noopener">اسألينا على واتساب</a>` : ''}</div>`;
}

/* ───── نسّقي باقتك ───── */
const STEPS = ['المناسبة', 'الألوان', 'الحجم والتغليف', 'الميزانية والتفاصيل', 'التوصيل والملخص'];
const bs = { step: 0, occasion: '', palette: '', size: '', wrap: '', budget: '', idea: '' };
function liveCard() {
  const rows = [['المناسبة', byId(K.occasions, bs.occasion)?.label], ['الألوان', bs.palette && pal(bs.palette).label], ['الحجم', byId(K.sizes, bs.size)?.label],
  ['التغليف', bs.wrap && wrapOf(bs.wrap).label], ['الميزانية', byId(K.budgets, bs.budget)?.label && byId(K.budgets, bs.budget).label + ' ' + C.CURRENCY]];
  $('#liveList').innerHTML = rows.map(([k, v]) => `<li><span>${k}</span><b>${esc(v || '—')}</b></li>`).join('');
}
function optButtons(list, key, render) {
  return `<div class="swatches" role="group">${list.map(o => `<button type="button" class="sw" data-set="${key}" data-v="${esc(o.id)}" aria-pressed="${bs[key] === o.id}">${render(o)}</button>`).join('')}</div>`;
}
// «حسب اللون» و«حسب الميزانية»: اختصار يعبّي خطوات التنسيق، ومكانه هنا بس
function quickStart() {
  $('#colRail').innerHTML = K.palettes.map(p => `<button type="button" class="swatch" data-bstart="palette" data-v="${esc(p.id)}" aria-pressed="${bs.palette === p.id}"><span class="dots">${p.colors.slice(0, 3).map(c => `<i style="background:${esc(c)}"></i>`).join('')}</span><span>${esc(p.label)}</span></button>`).join('');
  $('#budRail').innerHTML = K.budgets.map(b => `<button type="button" class="chip" data-bstart="budget" data-v="${esc(b.id)}" aria-pressed="${bs.budget === b.id}">${esc(b.label)} ${C.CURRENCY}</button>`).join('');
  $('#colBudBand').hidden = bs.step > 0;
}
function renderBuilder() {
  renderMyDesigns(); quickStart();
  $('#bSteps').innerHTML = STEPS.map((_, i) => `<span class="${i <= bs.step ? 'on' : ''}"></span>`).join('');
  const el = $('#builder'), st = bs.step;
  let body = `<p class="small muted" style="margin:0">الخطوة ${(st + 1).toLocaleString('ar-SA')} من ${STEPS.length.toLocaleString('ar-SA')}</p><h2 >${STEPS[st]}</h2>`;
  if (st === 0) body += optButtons(K.occasions, 'occasion', o => esc(o.label));
  if (st === 1) body += optButtons(K.palettes, 'palette', o => `<span class="dots">${o.colors.map(c => `<i style="background:${esc(c)}"></i>`).join('')}</span>${esc(o.label)}`);
  if (st === 2) body += `<div class="lbl" style="margin-bottom:8px">حجم الباقة</div>` + optButtons(K.sizes, 'size', o => `${esc(o.label)}<br><span class="hint">${esc(o.note)} · من ${money(o.from)}</span>`)
    + `<div class="lbl" style="margin:18px 0 8px">نوع التغليف</div>` + optButtons(K.wraps, 'wrap', o => `<span class="dots"><i style="background:${esc(o.color)};width:40px;border-radius:8px"></i></span>${esc(o.label)}`);
  if (st === 3) body += `<div class="lbl" style="margin-bottom:8px">الميزانية التقريبية (${C.CURRENCY})</div>` + optButtons(K.budgets, 'budget', o => esc(o.label))
    + `<div class="f" style="margin-top:18px"><label for="bIdea">وش التفاصيل اللي في بالك؟</label><textarea id="bIdea" maxlength="400" placeholder="مثل: أبيها مرتفعة، فيها ورد أبيض صغير، وشريطة عنابية">${esc(bs.idea)}</textarea></div>`;
  if (st === 4) { applyGift(bs); saveDesign(); }
  if (st === 4) body += `<form id="customForm" novalidate>${deliveryFields('c', bs)}${addonsFields('c', bs)}
    <div class="f"><label for="cCard">نص بطاقة الإهداء <span class="hint">(اختياري)</span></label><textarea id="cCard" name="card" maxlength="250">${esc(bs.card)}</textarea>${msgChips([bs.occasion || 'friend'], 'cCard')}</div>
    <button class="btn" style="width:100%">جهّزي الطلب</button></form><div id="customSummary"></div>`;
  const need = [bs.occasion, bs.palette, bs.size && bs.wrap, bs.budget][st];
  body += `<div class="nav-steps">${st > 0 ? '<button type="button" class="btn ghost" id="bPrev">→ السابق</button>' : '<span></span>'}
    ${st < 4 ? `<button type="button" class="btn" id="bNext" ${need ? '' : 'disabled'}>التالي ←</button>` : ''}</div>`;
  el.innerHTML = body; liveCard();
  $('#bPrev')?.addEventListener('click', () => { saveIdea(); bs.step--; renderBuilder(); $('#builder h2').focus?.(); });
  $('#bNext')?.addEventListener('click', () => { saveIdea(); bs.step++; renderBuilder(); });
  const cf = $('#customForm');
  if (cf) {
    cf.addEventListener('input', () => Object.assign(bs, readForm(cf)));
    cf.addEventListener('submit', e => {
      e.preventDefault(); Object.assign(bs, readForm(cf));
      if (!validate(cf, [['name', 'اكتبي اسمك'], ['district', 'اكتبي الحي'], ['date', 'اختاري التاريخ'], ['time', 'اختاري الساعة']])) return;
      cf.hidden = true;
      summaryBox($('#customSummary'), [['المناسبة', byId(K.occasions, bs.occasion)?.label], ['الألوان', pal(bs.palette).label], ['الحجم', byId(K.sizes, bs.size)?.label], ['التغليف', wrapOf(bs.wrap).label],
      ['الميزانية', byId(K.budgets, bs.budget)?.label + ' ' + C.CURRENCY], ['التفاصيل', bs.idea], ['الاسم', bs.name], ['المدينة والحي', addrTxt(bs)], ['موعد الاستلام', whenTxt(bs)], ['اسم المهدي', fromTxt(bs)], ['الإضافات', addonsList(bs).join(' · ')]],
        bs.card, customMessage(), () => { $('#customSummary').innerHTML = ''; cf.hidden = false; $('#cName').focus(); });
    });
  }
}
function saveIdea() { const t = $('#bIdea'); if (t) bs.idea = t.value.trim(); }
function customMessage() {
  return [`*طلب تنسيق باقة خاصة — ${C.STORE_NAME}* 🌷`, '',
  `المناسبة: ${byId(K.occasions, bs.occasion)?.label}`, `الألوان: ${pal(bs.palette).label}`,
  `الحجم: ${byId(K.sizes, bs.size)?.label} (${byId(K.sizes, bs.size)?.note})`, `التغليف: ${wrapOf(bs.wrap).label}`,
  `الميزانية: ${byId(K.budgets, bs.budget)?.label} ${C.CURRENCY}`, bs.idea ? `التفاصيل: ${bs.idea}` : null, '',
  `الاسم: ${bs.name}`, bs.to ? `المستلم: ${bs.to}` : null, `المدينة والحي: ${addrTxt(bs)}`, `موعد الاستلام: ${whenTxt(bs)}`, `اسم المهدي: ${fromTxt(bs)}`, ...(addonsList(bs).length ? ['الإضافات: ' + addonsList(bs).join(' · ')] : []),
  bs.card ? `\nنص البطاقة:\n«${bs.card}»` : null, '', 'أرجو تأكيد التوفر والسعر.'].filter(x => x !== null).join('\n');
}
document.addEventListener('click', e => {
  const b = e.target.closest('.sw[data-set]'); if (!b) return;
  bs[b.dataset.set] = b.dataset.v; saveIdea();
  $$(`.sw[data-set="${b.dataset.set}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
  const need = [bs.occasion, bs.palette, bs.size && bs.wrap, bs.budget][bs.step];
  if ($('#bNext')) $('#bNext').disabled = !need;
  liveCard();
});

document.addEventListener('click', e => {
  const b = e.target.closest('[data-bstart]'); if (!b) return;
  const k = b.dataset.bstart, v = b.dataset.v; bs[k] = bs[k] === v ? '' : v; renderBuilder();
  $(`[data-bstart="${k}"][data-v="${v}"]`)?.focus({ preventScroll: true });
});

/* ───── الدبش ───── */
const ds = { ref: '' };
function renderDabsh() {
  $('#inspGrid').innerHTML = K.dabsh.map(d => `<button type="button" class="insp" data-ref="${esc(d.id)}" aria-pressed="false">
    ${tones(d)}
    <div class="bd"><b>${esc(d.name)}</b><p class="small muted" style="margin:2px 0 6px">${esc(d.note)}</p><span class="pick">اختاريها كمرجع</span></div></button>`).join('');
  $('#inspGrid').addEventListener('click', e => {
    const b = e.target.closest('.insp'); if (!b) return;
    ds.ref = ds.ref === b.dataset.ref ? '' : b.dataset.ref;
    $$('.insp').forEach(x => { const on = x.dataset.ref === ds.ref; x.setAttribute('aria-pressed', on); $('.pick', x).textContent = on ? 'تم الاختيار ✓' : 'اختاريها كمرجع'; });
    $('#dRefShow').textContent = ds.ref ? byId(K.dabsh, ds.ref).name : 'ما اخترتي لوحة (اختياري)';
    toast(ds.ref ? 'انضاف المرجع لطلب الاستشارة' : 'شلنا المرجع');
  });
  const f = $('#dabshForm');
  f.innerHTML = `
   <div class="two">
    <div class="f"><label class="req" for="dName">اسمك</label><input id="dName" name="name" autocomplete="name" required><span class="err"></span></div>
    <div class="f"><label class="req" for="dDate">تاريخ المناسبة</label><input type="date" id="dDate" name="date" min="${todayISO()}" required><span class="err"></span></div>
   </div>
   <div class="two">
    <div class="f"><label class="req" for="dCity">المدينة</label><input id="dCity" name="city" value="${esc(C.CITY)}" required><span class="err"></span></div>
    <div class="f"><label class="req" for="dCount">عدد القطع التقريبي</label><input id="dCount" name="count" type="number" inputmode="numeric" min="1" max="500" placeholder="مثال: ٢٠" required><span class="err"></span></div>
   </div>
   <div class="f"><span class="lbl" id="dColL">الألوان اللي تفكرين فيها</span><div class="radios" role="group" aria-labelledby="dColL">${K.palettes.slice(0, 5).map((p, i) => `<input type="checkbox" id="dC${i}" name="colors" value="${esc(p.label)}"><label for="dC${i}">${esc(p.label)}</label>`).join('')}</div>
    <input name="colorsOther" placeholder="أو اكتبي ألوانك: مثل سكري مع ذهبي" style="margin-top:8px" aria-label="ألوان أخرى"></div>
   <div class="f"><label for="dBudget">الميزانية <span class="hint">(اختياري)</span></label><input id="dBudget" name="budget" placeholder="مثال: من ٣٠٠٠ إلى ٤٠٠٠ ريال"></div>
   <div class="f"><span class="lbl">لوحة الألوان المرجعية</span><span class="hint" id="dRefShow">ما اخترتي لوحة (اختياري)</span></div>
   <div class="f"><label for="dNotes">تفاصيل إضافية <span class="hint">(اختياري)</span></label><textarea id="dNotes" name="notes" maxlength="500" placeholder="نوع القطع، عدد الصواني، أي فكرة في بالك"></textarea></div>
   <button class="btn" style="width:100%">جهّزي طلب الاستشارة</button>`;
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate(f, [['name', 'اكتبي اسمك'], ['date', 'اختاري تاريخ المناسبة'], ['city', 'اكتبي المدينة'], ['count', 'اكتبي عدد تقريبي']])) return;
    const s = readForm(f); s.colors = $$('input[name=colors]:checked', f).map(x => x.value).concat(s.colorsOther ? [s.colorsOther] : []).join('، ');
    const ref = ds.ref ? byId(K.dabsh, ds.ref).name : '';
    const msg = [`*طلب استشارة دبش العروس — ${C.STORE_NAME}* 💍`, '', `الاسم: ${s.name}`, `تاريخ المناسبة: ${niceDate(s.date)}`, `المدينة: ${s.city}`,
    `عدد القطع التقريبي: ${s.count}`, `الألوان: ${s.colors || 'نتشاور فيها'}`, `الميزانية: ${s.budget || 'غير محددة'}`, ref ? `لوحة الألوان المرجعية: ${ref}` : null,
    s.notes ? `تفاصيل: ${s.notes}` : null, '', K.dabshPricesApproved ? 'أبي أحجز استشارة.' : 'أبي عرض سعر للتجهيز.'].filter(x => x !== null).join('\n');
    f.hidden = true;
    summaryBox($('#dabshSummary'), [['الاسم', s.name], ['تاريخ المناسبة', niceDate(s.date)], ['المدينة', s.city], ['عدد القطع', s.count], ['الألوان', s.colors], ['الميزانية', s.budget], ['المرجع', ref], ['تفاصيل', s.notes]],
      '', msg, () => { $('#dabshSummary').innerHTML = ''; f.hidden = false; $('#dName').focus(); }, K.dabshPricesApproved ? 'أرسلي طلب الاستشارة عبر واتساب' : 'اطلبي عرض سعر عبر واتساب');
  });
}

/* ───── شريط التوصيل ───── */
function cutoffInfo() {
  const c = C.SAME_DAY_CUTOFF; if (!c || !/^\d{1,2}:\d{2}$/.test(c)) return null;
  const [h, m] = c.split(':').map(Number), now = new Date(), end = new Date(); end.setHours(h, m, 0, 0);
  return { left: Math.round((end - now) / 60000), closed: now >= end };
}
function renderDbar() {
  const today = todayISO(), tom = plusDays(today, 1), cur = getDate(), ci = cutoffInfo();
  $$('.dd[data-dd]').forEach(b => {
    const v = b.dataset.dd === 'today' ? today : tom;
    b.setAttribute('aria-pressed', cur === v);
    if (b.dataset.dd === 'today') { b.disabled = !!(ci && ci.closed); b.title = b.disabled ? 'طلبات اليوم انقفلت' : ''; }
  });
  const pick = $('#ddDate'); pick.min = today;
  const custom = cur && cur !== today && cur !== tom;
  $('.dd-pick').classList.toggle('on', !!custom);
  if (custom) pick.value = cur;
  $('#ddPickTxt').textContent = custom ? dayName(cur) + ' ' + cur.slice(8).replace(/^0/, '') + '/' + cur.slice(5, 7).replace(/^0/, '') : 'اختاري تاريخ';
  const cut = $('#ddCut');
  if (ci) {
    cut.hidden = false;
    if (ci.closed) cut.textContent = 'طلبات اليوم انقفلت — نوصل من بكرة';
    else { const hh = Math.floor(ci.left / 60), mm = ci.left % 60; cut.textContent = `اطلبي خلال ${hh ? hh.toLocaleString('ar-SA') + ' س ' : ''}${mm.toLocaleString('ar-SA')} د ويوصل اليوم`; }
  } else cut.hidden = true;
  $$('input[type=date][name=date]').forEach(i => { if (!i.value && cur) { i.value = cur; i.dispatchEvent(new Event('input', { bubbles: true })); } });
}
document.addEventListener('click', e => {
  const b = e.target.closest('.dd[data-dd]'); if (!b || b.disabled) return;
  const v = b.dataset.dd === 'today' ? todayISO() : plusDays(todayISO(), 1);
  setDate(getDate() === v ? '' : v);
  if (getDate()) toast('التوصيل: ' + dayName(v) + ' 🌷');
});
$('#ddDate').addEventListener('change', e => { if (e.target.value) { setDate(e.target.value); toast('التوصيل: ' + niceDate(e.target.value)); } });

/* ───── السلة السريعة والمفضلة والعبارات ───── */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) { flyToCart(a); addToCart(a.dataset.add, 1); return; }
  const f = e.target.closest('[data-fav]'); if (f) { toggleFav(f.dataset.fav); return; }
  const m = e.target.closest('[data-msg]');
  if (m) { const ta = document.getElementById(m.dataset.target); if (ta) { ta.value = m.dataset.msg; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); } }
});
function renderFavs() {
  const items = favs.map(id => byId(K.bouquets, id)).filter(Boolean);
  $('#favBox').innerHTML = items.length ? `<div class="grid">${items.map(card).join('')}</div>`
    : `<div class="empty"><p>ما حطيتي قلب على أي باقة للحين. اضغطي ${HEART.replace('width="20" height="20"', 'width="18" height="18" style="vertical-align:-3px;fill:none"')} على الباقة اللي تعجبك وبتلقينها هنا.</p><a class="btn" href="#shop">تصفحي الباقات</a></div>`;
}

/* ───── ساعديني أختار ───── */
const fd = { step: 0, who: '', occ: '', col: '' };
function renderFinder() {
  const steps = ['لمين الهدية؟', 'وش المناسبة؟', 'وش الذوق؟', 'ترشيحاتنا لك'];
  $('#fSteps').innerHTML = steps.map((_, i) => `<span class="${i <= fd.step ? 'on' : ''}"></span>`).join('');
  const el = $('#finderBox'); let h = `<p class="small muted" style="margin:0">الخطوة ${(fd.step + 1).toLocaleString('ar-SA')} من ٤</p><h2 tabindex="-1">${steps[fd.step]}</h2>`;
  const opt = (list, key, lab) => `<div class="swatches" role="group">${list.map(o => `<button type="button" class="sw" data-fd="${key}" data-v="${esc(o.id)}" aria-pressed="${fd[key] === o.id}">${lab(o)}</button>`).join('')}</div>`;
  if (fd.step === 0) h += opt(K.recipients, 'who', o => esc(o.label));
  if (fd.step === 1) {
    const r = byId(K.recipients, fd.who), first = r ? r.occ : [];
    const occs = [...first.map(id => byId(K.occasions, id)), ...K.occasions.filter(o => !first.includes(o.id))].filter(Boolean);
    h += opt(occs, 'occ', o => `<span class="ci sm">${svgI(OCC_IC[o.id] || ICONS.gift)}</span>${esc(o.label)}`);
  }
  if (fd.step === 2) h += opt([{ id: 'any', label: 'يفاجئني — أي لون حلو', colors: ['#C2185B', '#F2B705', '#F6F1E7'] }, ...K.palettes], 'col', o => `<span class="dots">${o.colors.slice(0, 3).map(c => `<i style="background:${esc(c)}"></i>`).join('')}</span>${esc(o.label)}`);
  if (fd.step === 3) {
    const exact = K.bouquets.filter(b => b.occasions.includes(fd.occ) && (fd.col === 'any' || b.palette === fd.col));
    const near = K.bouquets.filter(b => !exact.includes(b) && (b.occasions.includes(fd.occ) || (fd.col !== 'any' && b.palette === fd.col)));
    const r = byId(K.recipients, fd.who), o = byId(K.occasions, fd.occ), c = fd.col === 'any' ? 'أي لون' : pal(fd.col).label;
    h += `<p class="muted">لـ <b>${esc(r?.label)}</b> · ${esc(o?.label)} · ${esc(c)}</p>`;
    h += exact.length ? `<div class="grid">${exact.map(card).join('')}</div>` : `<div class="empty"><p>ما عندنا باقة جاهزة بهالاختيارات بالضبط، بس نقدر ننسقها لك.</p></div>`;
    if (near.length) h += `<h3 style="margin-top:24px">باقات قريبة من ذوقك</h3><div class="grid">${near.slice(0, 4).map(card).join('')}</div>`;
    h += `<div class="finder-acts"><a class="btn" href="#custom" id="fdCustom">نسّقي باقة على ذوقك</a><button type="button" class="btn ghost" id="fdWa"><svg width="18" height="18"><use href="#i-wa"/></svg>ساعدوني أختار عبر واتساب</button></div>`;
  }
  h += `<div class="nav-steps">${fd.step > 0 ? '<button type="button" class="btn ghost" id="fdPrev">→ السابق</button>' : '<span></span>'}${fd.step === 3 ? '<button type="button" class="btn ghost" id="fdReset">ابدئي من جديد</button>' : ''}</div>`;
  el.innerHTML = h;
  $('#fdPrev')?.addEventListener('click', () => { fd.step--; renderFinder(); $('#finderBox h2').focus(); });
  $('#fdReset')?.addEventListener('click', () => { Object.assign(fd, { step: 0, who: '', occ: '', col: '' }); renderFinder(); $('#finderBox h2').focus(); });
  $('#fdCustom')?.addEventListener('click', () => { if (fd.occ) bs.occasion = fd.occ; if (fd.col && fd.col !== 'any') bs.palette = fd.col; });
  $('#fdWa')?.addEventListener('click', () => {
    const msg = [`السلام عليكم، ساعدوني أختار هدية من ${C.STORE_NAME} 🌷`, '', `الهدية لـ: ${byId(K.recipients, fd.who)?.label}`, `المناسبة: ${byId(K.occasions, fd.occ)?.label}`, `الذوق: ${fd.col === 'any' ? 'أي لون حلو' : pal(fd.col).label}`, getDate() ? `التوصيل: ${niceDate(getDate())}` : null].filter(Boolean).join('\n');
    if (WA.ready()) window.open(WA.link(msg), '_blank', 'noopener') || (location.href = WA.link(msg)); else toast('التواصل عبر واتساب بيتفعّل قريبًا 🌷');
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('.sw[data-fd]'); if (!b) return;
  fd[b.dataset.fd] = b.dataset.v; fd.step++; renderFinder(); $('#finderBox h2').focus(); window.scrollTo({ top: 0 });
});

/* ───── الاشتراك (يتفعّل من config) ───── */
const subState = { freq: 'أسبوعي', weeks: '4' };
function renderSub() {
  const f = $('#subForm'); if (f.dataset.ready) return; f.dataset.ready = 1;
  f.innerHTML = `<div class="f"><span class="lbl" id="sFreqL">كل كم يوصل الورد؟</span><div class="radios" role="radiogroup" aria-labelledby="sFreqL">
    ${['أسبوعي', 'كل أسبوعين', 'شهري'].map((v, i) => `<input type="radio" id="sF${i}" name="freq" value="${v}" ${i === 0 ? 'checked' : ''}><label for="sF${i}">${v}</label>`).join('')}</div></div>
   <div class="two"><div class="f"><label for="sCount">عدد التوصيلات</label><select id="sCount" name="count">${[4, 6, 8, 12].map(n => `<option>${n.toLocaleString('ar-SA')}</option>`).join('')}</select></div>
    <div class="f"><label for="sPal">الألوان المفضلة</label><select id="sPal" name="palette"><option>نوّعوا لي كل مرة</option>${K.palettes.map(p => `<option>${esc(p.label)}</option>`).join('')}</select></div></div>
   ${deliveryFields('s', subState)}
   <div class="f"><label for="sNotes">ملاحظات <span class="hint">(اختياري)</span></label><input id="sNotes" name="notes" placeholder="مثل: يوصل للمكتب يوم الأحد"></div>
   <button class="btn" style="width:100%">جهّزي طلب الاشتراك</button>`;
  $('label[for=sDate]', f).textContent = 'أول توصيل';
  f.addEventListener('submit', e => {
    e.preventDefault(); const s = Object.assign(subState, readForm(f));
    if (!validate(f, [['name', 'اكتبي اسمك'], ['district', 'اكتبي الحي'], ['date', 'اختاري تاريخ أول توصيل'], ['time', 'اختاري الساعة']])) return;
    const msg = [`*طلب اشتراك ورد — ${C.STORE_NAME}* 🌷`, '', `التكرار: ${s.freq}`, `عدد التوصيلات: ${s.count}`, `الألوان: ${s.palette}`, `الاسم: ${s.name}`, s.to ? `المستلم: ${s.to}` : null,
      `المدينة والحي: ${addrTxt(s)}`, `أول توصيل: ${whenTxt(s)}`, s.notes ? `ملاحظات: ${s.notes}` : null, '', 'أرجو تأكيد السعر والتفاصيل.'].filter(x => x !== null).join('\n');
    f.hidden = true;
    summaryBox($('#subSummary'), [['التكرار', s.freq], ['عدد التوصيلات', s.count], ['الألوان', s.palette], ['الاسم', s.name], ['المدينة والحي', addrTxt(s)], ['أول توصيل', whenTxt(s)], ['ملاحظات', s.notes]],
      '', msg, () => { $('#subSummary').innerHTML = ''; f.hidden = false; $('#sName').focus(); }, 'أرسلي طلب الاشتراك عبر واتساب');
  });
}

/* ───── ذكّريني بالمناسبة (ملف تقويم .ics بدون خادم) ───── */
function downloadICS({ who, occ, date }) {
  const icsEsc = t => String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const d = date.replace(/-/g, ''), d2 = plusDays(date, 1).replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const title = `${occ} — ${who}`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Harayer Al-Ward//AR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${d}-${Math.random().toString(36).slice(2)}@harayer`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d2}`, 'RRULE:FREQ=YEARLY',
    `SUMMARY:${icsEsc('🌷 ' + title)}`, `DESCRIPTION:${icsEsc(`لا تنسين ${occ} لـ ${who}. اطلبي ورد من ${C.STORE_NAME}: ${location.href.split('#')[0]}`)}`,
    'BEGIN:VALARM', 'TRIGGER:-P3D', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc('بعد ٣ أيام: ' + title)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = `تذكير ${who}.ics`.replace(/[\\/:*?"<>|]/g, ''); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('نزل التذكير — افتحيه وأضيفيه لتقويمك 📅');
}
$('#remForm').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (!validate(f, [['who', 'اكتبي لمين المناسبة'], ['date', 'اختاري التاريخ']])) return;
  const s = readForm(f); downloadICS({ who: s.who, occ: s.occ, date: s.date });
});

/* ═════ رحلة الهدية ═════ */
const RM = matchMedia('(prefers-reduced-motion: reduce)');
// العناوين تطلع كلمة كلمة
function splitWords(el) {
  if (el.dataset.split) return; el.dataset.split = 1;
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}">${esc(w)}</span>`).join(' ');
}
const wordsIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); wordsIO.unobserve(en.target); } }), { rootMargin: '0px 0px -12% 0px' }) : null;
function initWords(root = document) {
  $$('.words', root).forEach(el => { splitWords(el); if (RM.matches || !wordsIO || el.classList.contains('now')) requestAnimationFrame(() => el.classList.add('in')); else wordsIO.observe(el); });
}
// المشهد ٣: الأضواء على باقاتنا الحقيقية
const tint = (c, pct) => `color-mix(in srgb, ${c} ${pct}%, var(--bg))`;
function renderSpots() {
  const real = K.bouquets.filter(b => b.real);
  $('#spots').innerHTML = real.map((b, i) => {
    const src = b.spot || (b.images && b.images[0] && b.images[0].src);
    return `<article class="spot" data-tint="${esc(pal(b.palette).colors[1])}" data-deep="${esc(pal(b.palette).colors[0])}">
     <div class="spot-ph"><img src="${esc(src)}" alt="باقة ${esc(b.name)} من أعمال حراير" loading="lazy" width="960" height="1063"><span class="flags"><span class="kind">من أعمالنا</span>${b.badge ? `<span class="bdg">${esc(b.badge)}</span>` : ''}</span></div>
     <div class="spot-bd">
      <span class="spot-n" aria-hidden="true">${(i + 1).toLocaleString('ar-SA', { minimumIntegerDigits: 2 })}</span>
      <h3 class="words">${esc(b.name)}</h3>
      <p>${esc(b.desc)}</p>
      <p class="small muted">${esc(b.occasions.map(o => byId(K.occasions, o)?.label).filter(Boolean).join(' · '))}</p>
      <p class="price spot-price">${money(b.price)}</p>
      <div class="spot-acts">
       <button type="button" class="btn" data-add="${esc(b.id)}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2"/></svg>أضيفي للسلة</button>
       <a class="btn ghost" href="#bouquet-${esc(b.id)}">التفاصيل والطلب</a>
       ${favBtn(b, 'fav big')}
      </div>
     </div></article>`;
  }).join('');
  const s3 = $('#s3');
  const setTint = sp => { s3.style.setProperty('--tint', tint(sp.dataset.tint, 30)); s3.style.setProperty('--deep', sp.dataset.deep); };
  const first = $('.spot', s3); if (first) setTint(first);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { setTint(en.target); en.target.classList.add('on'); } }), { threshold: .3 });
    $$('.spot', s3).forEach(sp => io.observe(sp));
  } else $$('.spot', s3).forEach(sp => sp.classList.add('on'));
}
// المشهد ٢: الدخول من الشباك — يتبع النزول بدون ما يتحكم فيه
function initWindow() {
  const sec = $('#s2'), win = $('.s2-stage');
  if (!C.S2_VIDEO) { sec.hidden = true; return; }
  $$('.mag', sec).forEach(m => m.remove());
  if (C.S2_VIDEO) {
    $('#s2media').innerHTML = `<video muted loop playsinline preload="none" poster="${esc(C.WORKSHOP_POSTER)}" aria-label="يدين تنسق باقة ورد في مشغل حراير"><source src="${esc(C.S2_VIDEO)}" type="video/mp4"></video>`;
    $('#s2note').hidden = true;
  }
  if (C.WORKSHOP_VIDEO) $('#s2note').hidden = true;
  const vid = $('#s2media video');
  if (RM.matches) { win.style.setProperty('--p', 1); return; }
  let on = false, raf = 0;
  const tick = () => {
    raf = 0; const r = sec.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * .95 - r.top) / (vh * .75)));
    win.style.setProperty('--p', p.toFixed(3));
  };
  const onScroll = () => { if (on && !raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(en => {
    on = en.isIntersecting; if (on) onScroll();
    if (vid) { if (on) { vid.preload = 'auto'; vid.play().catch(() => { }); } else vid.pause(); }
  }), { rootMargin: '10% 0px' }).observe(sec);
  else win.style.setProperty('--p', 1);
  tick();
}
// زر «شاهدي»: يفتح الفيديو بشاشة كاملة (أو الصورة لين يوصل)
function openWatch() {
  const d = $('#vidDlg'), body = $('#vidBody');
  body.innerHTML = C.WORKSHOP_VIDEO
    ? `<video controls autoplay playsinline poster="${esc(C.WORKSHOP_POSTER)}"><source src="${esc(C.WORKSHOP_VIDEO)}" type="video/mp4"></video>`
    : `<img src="${esc(C.WORKSHOP_POSTER)}" alt="باقة مذهلة على طاولة المشغل في حراير"><p class="vid-soon">فيديو التنسيق بيوصل قريبًا 🌷</p>`;
  if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  $('#vidClose').focus();
}
function closeWatch() { const d = $('#vidDlg'); $('video', d)?.pause(); d.close ? d.close() : d.removeAttribute('open'); $('#vidBody').innerHTML = ''; $('#s2watch').focus(); }
$('#s2watch').addEventListener('click', openWatch);
$('#vidClose').addEventListener('click', closeWatch);
$('#vidDlg').addEventListener('click', e => { if (e.target.id === 'vidDlg') closeWatch(); });
$('#vidDlg').addEventListener('cancel', e => { e.preventDefault(); closeWatch(); });
// الباقة تطير للسلة
function flyToCart(btn) {
  if (RM.matches) return;
  const host = btn.closest('.card, .spot, .split, .live') || document;
  const img = $('img.real, .spot-ph img, .big-ph img, svg.art', host);
  const target = $$('a[href="#cart"]').find(a => { const r = a.getBoundingClientRect(); return r.width && r.height && getComputedStyle(a).visibility !== 'hidden'; });
  if (!img || !target) return;
  const a = img.getBoundingClientRect(), t = target.getBoundingClientRect();
  if (!a.width) return;
  const g = img.cloneNode(true); g.removeAttribute('id'); g.classList.add('flyer'); g.setAttribute('aria-hidden', 'true');
  const size = Math.min(a.width, a.height, 160);
  Object.assign(g.style, { left: (a.left + a.width / 2 - size / 2) + 'px', top: (a.top + a.height / 2 - size / 2) + 'px', width: size + 'px', height: size + 'px' });
  document.body.append(g);
  const dx = t.left + t.width / 2 - (a.left + a.width / 2), dy = t.top + t.height / 2 - (a.top + a.height / 2);
  const anim = g.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * .45}px, ${dy * .2 - 90}px) scale(.7) rotate(-12deg)`, opacity: 1, offset: .45 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-25deg)`, opacity: .4 }
  ], { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)' });
  anim.onfinish = () => { g.remove(); target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); };
}
/* ═════ رحلة الهدية: المشاهد ٤–٦ ═════ */
const GIFT_KEY = 'harayer-gift';
let gift = { text: '', card: '', pick: '' };
try { gift = Object.assign(gift, JSON.parse(localStorage.getItem(GIFT_KEY) || '{}')); } catch (e) { }
const saveGift = () => { try { localStorage.setItem(GIFT_KEY, JSON.stringify(gift)); } catch (e) { } renderS6(); };
function applyGift(st) {
  if (st._gift) return st; st._gift = 1;
  if (!st.card && gift.text) st.card = gift.text;
  const cd = gift.card && byId(K.designs.cards, gift.card);
  if (cd && !st.cardType) { st.addCard = '1'; st.cardType = cd.label; }
  if (gift.pick && !st.pick) { st.addPick = '1'; st.pick = gift.pick; }
  return st;
}
const FEEL = { fuchsia: 'فرح', sunny: 'بهجة', burgundy: 'حب عميق', blush: 'حنان', white: 'صفاء', peach: 'دفء', lilac: 'هدوء', mixed: 'احتفال' };
function renderS4(colId) {
  const sec = $('#s4'), p = pal(colId);
  $$('#feelSw .feel-b').forEach(b => b.setAttribute('aria-pressed', b.dataset.col === colId));
  sec.style.setProperty('--tint', tint(p.colors[1], 26)); sec.style.setProperty('--deep', p.colors[0]);
  const items = K.bouquets.filter(b => b.palette === colId);
  $('#feelLine').innerHTML = `<b>${esc(FEEL[colId] || p.label)}</b> — ${esc(p.label)}: ${items.length ? `${items.length.toLocaleString('ar-SA')} ${items.length > 2 ? 'باقات' : 'باقة'} بهالإحساس` : 'ما عندنا باقة جاهزة بهاللون للحين، نقدر ننسقها لك'}`;
  $('#feelRail').innerHTML = items.length ? items.map(card).join('') : `<a class="btn" href="#custom" id="feelCustom">نسّقي باقة بلون ${esc(p.label)}</a>`;
  $('#feelCustom')?.addEventListener('click', () => { bs.palette = colId; });
  $('#feelAll').href = '#shop/col-' + colId; $('#feelAll').hidden = !items.length;
}
function initS4() {
  $('#feelSw').innerHTML = K.palettes.map(p => `<button type="button" class="feel-b" data-col="${esc(p.id)}" aria-pressed="false" style="--c1:${esc(p.colors[0])};--c2:${esc(p.colors[1])};--c3:${esc(p.colors[2])}"><span class="feel-dot" aria-hidden="true"></span><span>${esc(FEEL[p.id] || p.label)}</span></button>`).join('');
  $('#feelSw').addEventListener('click', e => { const b = e.target.closest('.feel-b'); if (b) renderS4(b.dataset.col); });
  renderS4('fuchsia');
}
function initS5() {
  const D = K.designs, ta = $('#giftMsg');
  const thumb = (img, label, kind, val) => `<button type="button" class="gthumb ${kind}" data-g="${kind}" data-v="${esc(val)}" aria-pressed="false" aria-label="${esc(label)}"><img src="${esc(img)}" alt="" loading="lazy"><span>${esc(label)}</span></button>`;
  $('#panCards').innerHTML = D.cards.map(c => thumb(c.img, c.label, 'card', c.id)).join('');
  $('#panPicks').innerHTML = D.picks.map(c => thumb(c.img, c.label, 'pick', c.label)).join('');
  const chips = () => { const occ = (D.cards.find(c => c.id === gift.card) || {}).id; $('#giftChips').innerHTML = msgChips(occ && K.cardMessages[occ] ? [occ] : ['love', 'birthday', 'friend'], 'giftMsg').replace('msg-chips', 'msg-chips inner'); };
  const show = () => {
    $('#giftShow').textContent = gift.text || 'رسالتك بتظهر هنا 🌷';
    $('#giftN').textContent = (gift.text || '').length.toLocaleString('ar-SA');
    const cd = byId(D.cards, gift.card); $('#giftFront').src = cd ? cd.img : D.cards[0].img;
    const pk = D.picks.find(x => x.label === gift.pick); $('#giftPick').hidden = !pk; if (pk) $('#giftPick').src = pk.img;
    $$('.gthumb').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === 'card' ? b.dataset.v === gift.card : b.dataset.v === gift.pick));
  };
  ta.value = gift.text || '';
  ta.addEventListener('input', () => { gift.text = ta.value; show(); saveGift(); });
  $('#s5').addEventListener('click', e => {
    const b = e.target.closest('.gthumb'); if (!b) return;
    const k = b.dataset.g, v = b.dataset.v; gift[k] = gift[k] === v ? '' : v; show(); saveGift(); if (k === 'card') chips();
    toast(gift[k] ? (k === 'card' ? 'اخترتي كرت ' : 'اخترتي تغريسة ') + (k === 'card' ? byId(D.cards, v).label : v) + ' — ينضاف لطلبك' : 'انشال الاختيار');
  });
  $$('.gtabs [role=tab]').forEach(t => t.addEventListener('click', () => {
    $$('.gtabs [role=tab]').forEach(x => x.setAttribute('aria-selected', x === t));
    $('#panCards').hidden = t.id !== 'tabCards'; $('#panPicks').hidden = t.id !== 'tabPicks';
  }));
  chips(); show();
}
function renderS6() {
  const el = $('#s6acts'); if (!el) return;
  const n = cartCount();
  el.innerHTML = (n ? `<a class="btn" href="#cart">كمّلي طلبك (${n.toLocaleString('ar-SA')} ${n > 2 ? 'باقات' : 'باقة'})</a><a class="btn ghost" href="#shop">أضيفي باقة ثانية</a>`
    : `<a class="btn" href="#shop">اختاري باقتك واطلبي</a><a class="btn ghost" href="#custom">نسّقي باقتك بنفسك</a>`)
    + (gift.text || gift.card || gift.pick ? `<p class="small muted s6-gift">ينضاف لطلبك: ${[gift.card && 'كرت ' + byId(K.designs.cards, gift.card).label, gift.pick && 'تغريسة «' + esc(gift.pick) + '»', gift.text && 'رسالتك على الكرت'].filter(Boolean).join(' · ')}</p>` : '');
}
function initS6() {
  renderS6();
  const box = $('.gift-box'); $('#s6').classList.add('has-vid');
  if (C.GIFT_POSTER) $('#giftStill').src = C.GIFT_POSTER;
  if (C.GIFT_VIDEO && !RM.matches) {
    $('#s6').classList.add('has-vid');
    $('#giftStill').remove();
    box.insertAdjacentHTML('afterbegin', `<video class="gift-vid" muted loop playsinline preload="none" poster="${esc(C.GIFT_POSTER)}" aria-label="شريطة حرير عنابية تنربط فيونكة على صندوق هدية"><source src="${esc(C.GIFT_VIDEO)}" type="video/mp4"></video><span class="vid-label">فيديو توضيحي</span>`);
    const v = $('video', box);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { v.preload = 'auto'; v.play().catch(() => { }); } else v.pause(); }), { threshold: .3 }).observe(box);
    return;
  }
}
/* مكتبة الورد */
const F = window.FLOWERS, BQ_KEY = 'harayer-mybq';
const flt = { type: 'all', color: 'all', shape: 'all', limit: 40 };
let myBq = {}; try { myBq = JSON.parse(localStorage.getItem(BQ_KEY) || '{}'); } catch (e) { myBq = {}; }
const bqCount = () => Object.values(myBq).reduce((a, b) => a + b, 0);
const flById = id => F.ALL.find(f => f.id === id);
function saveBq() { try { localStorage.setItem(BQ_KEY, JSON.stringify(myBq)); } catch (e) { } renderBqBar(); }
function flChips(el, list, key) { el.innerHTML = [{ id: 'all', label: 'الكل' }, ...list].map(o => `<button type="button" class="chip" data-flk="${key}" data-v="${esc(o.id)}" aria-pressed="${flt[key] === o.id}">${o.hex ? `<i class="cdot" style="background:${esc(o.hex)}"></i>` : ''}${esc(o.label)}</button>`).join(''); }
function renderFlowers() {
  flChips($('#flType'), F.TYPES, 'type'); flChips($('#flColor'), F.COLORS, 'color'); flChips($('#flShape'), F.SHAPES, 'shape');
  const items = F.ALL.filter(f => (flt.type === 'all' || f.type === flt.type) && (flt.color === 'all' || f.color === flt.color) && (flt.shape === 'all' || f.shape === flt.shape));
  $('#flCount').textContent = `${items.length.toLocaleString('ar-SA')} وردة`;
  $('#flGrid').innerHTML = items.slice(0, flt.limit).map(f => `<button type="button" class="fl" data-fl="${f.id}" aria-label="أضيفي ${esc(f.name)} ${esc(f.shapeLabel)} لباقتك">${F.svgFor(f)}<b>${esc(f.name)}</b><span>${esc(f.shapeLabel)} · #${f.n.toLocaleString('ar-SA')}</span><i class="fl-n"${myBq[f.id] ? '' : ' hidden'}>${(myBq[f.id] || 0).toLocaleString('ar-SA')}</i></button>`).join('');
  $('#flMore').hidden = items.length <= flt.limit;
  renderBqBar();
}
function renderBqBar() {
  const n = bqCount(); $('#myBq').hidden = !n && $('#myBqPanel').hidden;
  $('#myBqN').textContent = n.toLocaleString('ar-SA');
  $('#myBqDots').innerHTML = Object.keys(myBq).slice(0, 8).map(id => `<i style="background:${esc(flById(id).hex)}"></i>`).join('');
  $$('.fl[data-fl]').forEach(b => { const i = $('.fl-n', b), q = myBq[b.dataset.fl] || 0; i.hidden = !q; i.textContent = q.toLocaleString('ar-SA'); });
  if (!$('#myBqPanel').hidden) renderBqPanel();
}
const bqState = {};
function renderBqPanel() {
  const ids = Object.keys(myBq);
  $('#bqList').innerHTML = ids.length ? ids.map(id => { const f = flById(id); return `<li><span class="bq-ic">${F.svgFor(f)}</span><span><b>${esc(f.name)}</b><span class="small muted"> · ${esc(f.shapeLabel)}</span></span>${qtyCtl(id, myBq[id])}</li>`; }).join('') : '<li class="muted">باقتك فاضية — اضغطي على أي وردة.</li>';
  const f = $('#bqForm');
  if (!f.dataset.ready) {
    f.dataset.ready = 1;
    f.innerHTML = `<div class="f"><label for="bqWrap">التغليف</label><select id="bqWrap" name="wrap">${K.wraps.map(w => `<option>${esc(w.label)}</option>`).join('')}</select></div>
     ${deliveryFields('q', applyGift(bqState))}
     <div class="f"><label for="qCard">نص بطاقة الإهداء <span class="hint">(اختياري)</span></label><textarea id="qCard" name="card" maxlength="250">${esc(bqState.card)}</textarea></div>
     <button class="btn" style="width:100%">جهّزي طلب باقتي</button>`;
    f.addEventListener('submit', e => {
      e.preventDefault(); const s = Object.assign(bqState, readForm(f));
      if (!bqCount()) { toast('أضيفي ورد لباقتك أول'); return; }
      if (!validate(f, [['name', 'اكتبي اسمك'], ['district', 'اكتبي الحي'], ['date', 'اختاري التاريخ'], ['time', 'اختاري الساعة']])) return;
      const lines = Object.keys(myBq).map(id => { const fl = flById(id); return `${fl.name} (${fl.shapeLabel}) × ${myBq[id]} — #${fl.n}`; });
      const msg = [`*باقة من اختياري — مكتبة ورد ${C.STORE_NAME}* 🌷`, '', ...lines.map(x => '• ' + x), `المجموع: ${bqCount()} وردة`, `التغليف: ${s.wrap}`, '',
        `الاسم: ${s.name}`, s.to ? `المستلم: ${s.to}` : null, `المدينة والحي: ${addrTxt(s)}`, `موعد الاستلام: ${whenTxt(s)}`, `اسم المهدي: ${fromTxt(s)}`,
        s.card ? `\\nنص البطاقة:\\n«${s.card}»` : null, '', 'أرجو تأكيد المتوفر من هالورد والسعر.'].filter(x => x !== null).join('\n').replace(/\\n/g, '\n');
      f.hidden = true;
      summaryBox($('#bqSummary'), [['الورد', lines.join(' ، ')], ['التغليف', s.wrap], ['الاسم', s.name], ['المدينة والحي', addrTxt(s)], ['موعد الاستلام', whenTxt(s)], ['اسم المهدي', fromTxt(s)]],
        s.card, msg, () => { $('#bqSummary').innerHTML = ''; f.hidden = false; $('#qName').focus(); }, 'أرسلي باقتي عبر واتساب');
    });
  }
}
document.addEventListener('click', e => {
  const c = e.target.closest('.chip[data-flk]'); if (c) { flt[c.dataset.flk] = c.dataset.v; flt.limit = 40; renderFlowers(); return; }
  const fl = e.target.closest('.fl[data-fl]');
  if (fl) { if (bqCount() >= 80) { toast('وصلتي ٨٠ وردة — كلمينا للباقات الأكبر'); return; } const id = fl.dataset.fl; myBq[id] = (myBq[id] || 0) + 1; saveBq(); toast('انضافت ' + flById(id).name + ' لباقتك 🌷'); return; }
  const q = e.target.closest('#bqList [data-q]');
  if (q) { const id = q.dataset.id; myBq[id] = (myBq[id] || 0) + +q.dataset.q; if (myBq[id] <= 0) delete myBq[id]; saveBq(); }
});
$('#flMore').addEventListener('click', () => { flt.limit += 40; renderFlowers(); });
$('#myBqBar').addEventListener('click', () => {
  const p = $('#myBqPanel'), o = p.hidden; p.hidden = !o; $('#myBqBar').setAttribute('aria-expanded', o); $('#myBq').classList.toggle('open', o);
  if (o) { renderBqPanel(); $('#bqList').scrollIntoView({ block: 'nearest' }); }
});
/* الروشان: الشباك ينفتح، والورد ينزل من فوق الدرابزين */
/* الروشن: الباب ينفتح، يطلع منه ورد وردي، وبعدها يطلع الشعار — dx: وين يروح الورد يمين/يسار (cqw) */
const FALLS = [[-14, 0, 6.6, 'fall-1', 3.2, 220], [9, .2, 7.2, 'petal', 1.8, -260], [-5, .4, 6.8, 'fall-3', 2.8, -160], [16, .55, 7.6, 'fall-p4', 2.6, 240], [-19, .7, 7, 'petal', 1.6, 300],
  [4, .85, 6.6, 'fall-p2', 2.9, -200], [-9, 1, 7.4, 'petal', 1.7, 260], [13, 1.2, 6.9, 'fall-1', 2.6, -180], [-2, 1.4, 7.3, 'fall-p4', 2.3, 280], [20, 1.6, 6.7, 'fall-3', 2.5, 190],
  [-16, 1.8, 7.1, 'petal', 1.6, -240], [7, 2, 6.8, 'fall-p2', 2.4, 210]];
const FALL_IMG = { 'fall-1': "assets/roshan/fall-1.webp", 'fall-3': "assets/roshan/fall-3.webp", 'fall-p2': "assets/roshan/fall-p2.webp", 'fall-p4': "assets/roshan/fall-p4.webp", petal: "assets/roshan/petal-p.webp" };
function initRoshan() {
  const s1 = $('#s1'), el = $('#roshan'), small = matchMedia('(max-width: 899px)').matches;
  const cx = small ? 50 : 50.08, k = small ? 2.6 : 1.35;
  s1.classList.add('has-video', 'has-roshan'); el.hidden = false;
  el.innerHTML = `<div class="rsh-sc" role="img" aria-label="شباك روشان خشبي في جدار حجر جداوي، ينفتح ويطلع منه ورد وردي وشعار حراير الورد">
    <picture><source media="(max-width: 899px)" srcset="assets/roshan/window-mobile.webp"><img class="rsh-wall" src="assets/roshan/window.webp" alt="" fetchpriority="high"></picture>
    <div class="rsh-door"><div class="rsh-in"><img class="rsh-logo" src="assets/logo/roshan-logo-cream.svg" alt=""></div><img class="rsh-d2 l" src="assets/roshan/door2-l.webp" alt=""><img class="rsh-d2 r" src="assets/roshan/door2-r.webp" alt=""></div>
    ${RM.matches ? '' : FALLS.map(([dx, d, t, kk, w, r]) => { const ww = w * k; return `<img class="rsh-f" src="${FALL_IMG[kk]}" alt="" style="--x:${(cx - ww / 2).toFixed(2)};--w:${ww.toFixed(2)};--dx:${dx * (small ? 1.6 : 1)}cqw;--dl:${(1.7 + d).toFixed(2)}s;--t:${t}s;--r:${r}deg">`; }).join('')}
   </div>${C.HERO_ROSHAN_LABEL ? `<span class="vid-label">${esc(C.HERO_ROSHAN_LABEL)}</span>` : ''}
   ${RM.matches ? '' : '<button type="button" class="vid-toggle" id="rshToggle" aria-label="أوقفي الحركة">❚❚</button>'}`;
  if (RM.matches) { el.classList.add('open'); return; }
  const start = () => el.classList.add('open', 'run');
  const imgs = $$('.rsh-wall, .rsh-d2', el).map(i => i.decode ? i.decode().catch(() => { }) : 0);
  // لو فيه مقطع بداية فوقه، الشباك ينتظر لين توصلين له
  const seen = C.GATE_VIDEO && 'IntersectionObserver' in window ? new Promise(r => { const o = new IntersectionObserver(([en]) => { if (en.isIntersecting) { o.disconnect(); r(); } }, { threshold: .35 }); o.observe(s1); }) : 0;
  Promise.all([seen, Promise.race([Promise.all(imgs), new Promise(r => setTimeout(r, 2500))])]).then(() => setTimeout(start, 150));
  let paused = false;
  $('#rshToggle').addEventListener('click', e => { paused = !paused; el.classList.toggle('paused', paused); e.currentTarget.textContent = paused ? '▶' : '❚❚'; e.currentTarget.setAttribute('aria-label', paused ? 'شغّلي الحركة' : 'أوقفي الحركة'); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => el.classList.toggle('off', !en.isIntersecting)).observe(s1);
}
/* فيديو أول شاشة */
function initHeroVideo() {
  const s1 = $('#s1'), box = $('#s1vid'), big = matchMedia('(min-width: 900px)').matches;
  const rv = big ? C.ROSHAN_VIDEO_WIDE || C.ROSHAN_VIDEO : C.ROSHAN_VIDEO || C.ROSHAN_VIDEO_WIDE;
  if (rv) {
    s1.classList.add('has-video'); box.hidden = false;
    box.innerHTML = `<video ${RM.matches ? '' : 'autoplay'} muted playsinline preload="${RM.matches ? 'none' : 'auto'}" ${C.ROSHAN_POSTER ? `poster="${esc(C.ROSHAN_POSTER)}"` : ''} aria-hidden="true"><source src="${esc(rv)}" type="video/mp4"></video>${C.HERO_VIDEO_LABEL ? `<span class="vid-label">${esc(C.HERO_VIDEO_LABEL)}</span>` : ''}`;
    return;
  }
  if (C.HERO_ROSHAN) return initRoshan();
  if (!C.HERO_VIDEO) {
    if (C.HERO_POSTER) { s1.classList.add('has-video'); box.hidden = false; box.innerHTML = `<img src="${esc(C.HERO_POSTER)}" alt="">`; }
    return;
  }
  s1.classList.add('has-video'); box.hidden = false;
  box.style.setProperty('--poster', `url("${new URL(C.HERO_POSTER, location.href).href}")`);
  const auto = !RM.matches;
  const wide = C.HERO_VIDEO_WIDE && matchMedia('(min-width: 900px)').matches;
  box.innerHTML = `<video ${auto ? 'autoplay' : ''} muted loop playsinline preload="${auto ? 'auto' : 'none'}" poster="${esc(C.HERO_POSTER)}" aria-hidden="true"><source src="${esc(wide ? C.HERO_VIDEO_WIDE : C.HERO_VIDEO)}" type="video/mp4"></video>
   ${C.HERO_VIDEO_LABEL ? `<span class="vid-label">${esc(C.HERO_VIDEO_LABEL)}</span>` : ''}
   <button type="button" class="vid-toggle" id="heroToggle" aria-label="${auto ? 'أوقفي الفيديو' : 'شغّلي الفيديو'}">${auto ? '❚❚' : '▶'}</button>`;
  const v = $('video', box), t = $('#heroToggle');
  t.addEventListener('click', () => { if (v.paused) { v.play().catch(() => { }); t.textContent = '❚❚'; t.setAttribute('aria-label', 'أوقفي الفيديو'); } else { v.pause(); t.textContent = '▶'; t.setAttribute('aria-label', 'شغّلي الفيديو'); } });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(en => { if (!auto || t.textContent === '▶') return; en.isIntersecting ? v.play().catch(() => { }) : v.pause(); })).observe(s1);
}
/* ٢٠٠ تشكيلة */
const DZ = window.DESIGNS, dzf = { container: 'all', palette: 'all', size: 'all', limit: 24 };
const dzCard = d => `<article class="dz"><div class="dz-ph">${DZ.svg(d)}<span class="kind">رسم توضيحي</span></div><div class="dz-bd"><h3>${esc(d.name)}</h3>
 <p class="small muted">تشكيلة #${d.n.toLocaleString('ar-SA')} · ${esc(d.containerLabel)} · ${esc(d.sizeLabel)} · ${esc(pal(d.palette).label)}</p>
 <div class="dz-acts"><button type="button" class="btn" data-dz-wa="${d.id}"><svg width="18" height="18"><use href="#i-wa"/></svg>اطلبيها</button><a class="btn ghost" href="#custom" data-dz-custom="${d.id}">عدّليها</a></div></div></article>`;
function renderDesigns() {
  const ch = (el, list, key) => { el.innerHTML = [{ id: 'all', label: 'الكل' }, ...list].map(o => `<button type="button" class="chip" data-dzk="${key}" data-v="${esc(o.id)}" aria-pressed="${dzf[key] === o.id}">${esc(o.label)}</button>`).join(''); };
  ch($('#dzCont'), DZ.CONTAINERS, 'container'); ch($('#dzCol'), K.palettes, 'palette'); ch($('#dzSize'), DZ.SIZES, 'size');
  const items = DZ.ALL.filter(d => ['container', 'palette', 'size'].every(k => dzf[k] === 'all' || d[k] === dzf[k]));
  $('#dzCount').textContent = items.length.toLocaleString('ar-SA') + ' تشكيلة';
  $('#dzGrid').innerHTML = items.slice(0, dzf.limit).map(dzCard).join('');
  $('#dzMore').hidden = items.length <= dzf.limit;
}
document.addEventListener('click', e => {
  const c = e.target.closest('.chip[data-dzk]'); if (c) { dzf[c.dataset.dzk] = c.dataset.v; dzf.limit = 24; renderDesigns(); return; }
  const w = e.target.closest('[data-dz-wa]');
  if (w) { const d = DZ.ALL.find(x => x.id === w.dataset.dzWa); const msg = [`السلام عليكم، أبي التشكيلة «${d.name}» رقم ${d.n} من ${C.STORE_NAME} 🌷`, `التغليف: ${d.containerLabel}`, `الحجم: ${d.sizeLabel}`, `الألوان: ${pal(d.palette).label}`, getDate() ? `التوصيل: ${niceDate(getDate())}` : null, gift.text ? `نص الكرت: «${gift.text}»` : null, '', 'أرجو تأكيد المتوفر والسعر.'].filter(x => x !== null).join('\n');
    if (WA.ready()) window.open(WA.link(msg), '_blank', 'noopener') || (location.href = WA.link(msg)); else toast('التواصل عبر واتساب بيتفعّل قريبًا 🌷'); return; }
  const cu = e.target.closest('[data-dz-custom]');
  if (cu) { const d = DZ.ALL.find(x => x.id === cu.dataset.dzCustom); bs.palette = d.palette; bs.size = { mini: 's', mid: 'm', big: 'l', lux: 'xl', tall: 'm' }[d.size]; bs.wrap = { vase: 'vase', wrap: 'ivory', box: 'black', basket: 'kraft', glass: 'vase' }[d.container]; bs.idea = `مثل التشكيلة «${d.name}» رقم ${d.n}`; bs.step = 0; }
});
$('#dzMore').addEventListener('click', () => { dzf.limit += 24; renderDesigns(); });
/* كتالوج حراير (١٢٢ باقة بأسماء أصلية) */
const CT = window.HARAYER_CATALOG || [], ctf = { cat: 'all', limit: 24 };
const ctCats = [...new Set(CT.map(x => x.cat))].map(c => ({ id: c, label: c }));
const ctCard = x => `<article class="dz"><div class="dz-ph">${x.img ? `<img class="real" src="${esc(x.img)}" alt="باقة ${esc(x.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover"><span class="kind">من أعمالنا</span>`
  : DZ.svg(Object.assign({ n: x.n + 500, name: x.name, palette: 'mixed' }, x.art)) + '<span class="kind">رسم توضيحي</span>'}</div><div class="dz-bd"><h3>${esc(x.name)}</h3>
 <p class="small muted">${esc(x.cat)} · ${esc(x.size)}</p><p class="small">${esc(x.desc)}</p><p class="small muted">للمناسبات: ${esc(x.occ)}</p>
 <div class="dz-acts"><button type="button" class="btn" data-ct-wa="${x.n}"><svg width="18" height="18"><use href="#i-wa"/></svg>اطلبيها</button></div></div></article>`;
function renderCatalog() {
  $('#ctCat').innerHTML = [{ id: 'all', label: 'الكل' }, ...ctCats].map(o => `<button type="button" class="chip" data-ctk="${esc(o.id)}" aria-pressed="${ctf.cat === o.id}">${esc(o.label)}</button>`).join('');
  const items = CT.filter(x => (ILLUS || x.img) && (ctf.cat === 'all' || x.cat === ctf.cat));
  $('#ctCount').textContent = items.length.toLocaleString('ar-SA') + ' باقة';
  $('#ctGrid').innerHTML = items.slice(0, ctf.limit).map(ctCard).join('');
  $('#ctMore').hidden = items.length <= ctf.limit;
}
document.addEventListener('click', e => {
  const c = e.target.closest('.chip[data-ctk]'); if (c) { ctf.cat = c.dataset.ctk; ctf.limit = 24; renderCatalog(); return; }
  const w = e.target.closest('[data-ct-wa]');
  if (w) { const x = CT.find(i => i.n === +w.dataset.ctWa); const msg = [`السلام عليكم، أبي باقة «${x.name}» (رقم ${x.n} في كتالوج ${C.STORE_NAME}) 🌷`, `${x.cat} · ${x.size}`, `التغليف: ${x.wrap}`, getDate() ? `التوصيل: ${niceDate(getDate())}` : null, gift.text ? `نص الكرت: «${gift.text}»` : null, '', 'أرجو تأكيد المتوفر والسعر.'].filter(v => v !== null).join('\n');
    if (WA.ready()) window.open(WA.link(msg), '_blank', 'noopener') || (location.href = WA.link(msg)); else toast('التواصل عبر واتساب بيتفعّل قريبًا 🌷'); }
});
$('#ctMore').addEventListener('click', () => { ctf.limit += 24; renderCatalog(); });

function renderDzTeaser() { const pick = [3, 27, 58, 91, 122, 147, 176, 199].map(n => DZ.ALL[n - 1]); $('#dzTeaser').innerHTML = pick.map(dzCard).join(''); }

function renumberScenes() {
  let k = 0;
  $$('.story .sc:not(.s1)').forEach(sc => { if (sc.hidden) return; const e = $('.eyebrow', sc); if (!e) return; k++; e.textContent = e.textContent.replace(/^[^·]+·/, k.toLocaleString('ar-SA') + ' ·'); });
}
function initJourney() { if (C.SHOW_SPOTLIGHT === false) $('#s3').hidden = true; if (K.bouquets.length < 8) $('#s3').classList.add('compact'); initHeroVideo(); renderDzTeaser(); renderSpots(); initWindow(); if ($('#s4')) initS4(); initS5(); initS6(); initWords(); renumberScenes(); }


/* ═════════ ترقية التسوّق ═════════ */
const HAS_PRICES = K.bouquets.some(b => b.price != null);
const hit = (text, q) => { const t = ' ' + norm(text).replace(/[^\p{L}\p{N}-]+/gu, ' '); return q.includes(' ') ? t.includes(' ' + q) || t.includes(' ال' + q) : t.includes(' ' + q) || t.includes(' ال' + q) || t.includes(' و' + q) || t.includes(' ب' + q); };
const bqText = b => norm([b.name, b.code, b.desc, pal(b.palette).label, ...b.occasions.map(o => byId(K.occasions, o)?.label), ...(b.contents || []).map(c => c.flower)].join(' '));
function forMatch(b, rid) {
  if (rid === 'all') return true;
  if (b.for && b.for.length) return b.for.includes(rid);
  const r = byId(K.recipients || [], rid); return !!r && b.occasions.some(o => r.occ.includes(o));
}
const PPL_IC = {
  mom: '<path d="M12 20s-6.5-4.2-6.5-9.2A3.8 3.8 0 0 1 12 8.6a3.8 3.8 0 0 1 6.5 2.2c0 5-6.5 9.2-6.5 9.2z"/><path d="M12 8.6V4M10 5.5 12 4l2 1.5"/>',
  partner: '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M12 4l1 2-1 1.5L11 6z"/>',
  friend: '<circle cx="8.5" cy="8" r="3"/><circle cx="15.5" cy="8" r="3"/><path d="M3 19c.6-3.4 2.8-5 5.5-5s4.9 1.6 5.5 5M13.5 14.3c.6-.2 1.3-.3 2-.3 2.7 0 4.9 1.6 5.5 5"/>',
  baby: '<path d="M8 10h8l-1 10H9zM10 10V7a2 2 0 0 1 4 0v3M9.5 14h5M9.5 17h5"/>',
  coworker: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5.5h6v2M3.5 12.5h17"/>',
  sick: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9.5v5M9.5 12h5"/>'
};
function suggest(raw) {
  const q = norm(raw.trim()); if (q.length < 2) return null;
  const has = f => K.bouquets.some(f);
  const g = [
    ['الباقات', K.bouquets.filter(b => hit(bqText(b), q)).map(b => ({ t: b.name, s: b.code || '', h: '#bouquet-' + b.id }))],
    ['منتجات الضيافة', (K.collections.coffee?.items || []).filter(i => hit(`${K.collections.coffee.title} ${i.name} جك قهوة ضيافة أكواب`, q)).map(i => ({ t: K.collections.coffee.title, h: '#col-coffee' }))],
    ['المناسبات', K.occasions.filter(o => hit(o.label, q) && has(b => b.occasions.includes(o.id))).map(o => ({ t: o.label, h: '#shop/occ-' + o.id }))],
    ['لمين الهدية', (K.recipients || []).filter(r => hit(r.label, q) && has(b => forMatch(b, r.id))).map(r => ({ t: r.label, h: '#shop/for-' + r.id }))],
    ['الألوان', K.palettes.filter(p => hit(p.label, q) && has(b => b.palette === p.id)).map(p => ({ t: p.label, h: '#shop/col-' + p.id }))]];
  let left = 5;
  return g.map(([n, l]) => { const x = l.slice(0, Math.max(0, left)); left -= x.length; return [n, x]; }).filter(([, l]) => l.length);
}
function combo(inp, list) {
  let act = -1, opts = [];
  const close = () => { list.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); act = -1; };
  const go = h => { close(); inp.blur(); if (inp.id === 'hQ') inp.value = ''; if (location.hash === h) route(); else location.hash = h; };
  const draw = () => {
    const r = suggest(inp.value); if (!r) return close();
    let i = 0; opts = [];
    list.innerHTML = r.length ? r.map(([n, l]) => `<li role="presentation" class="sg-h">${esc(n)}</li>` + l.map(o => { const id = `${list.id}-${i++}`; opts.push(o); return `<li role="option" id="${id}" data-h="${esc(o.h)}" aria-selected="false"><span>${esc(o.t)}</span>${o.s ? `<small dir="ltr">${esc(o.s)}</small>` : ''}</li>`; }).join('')).join('')
      : `<li role="presentation" class="sg-none"><p>ما لقينا شي بهالكلمة</p><div><a href="#custom">نسّقي باقتك</a>${WA.ready() ? `<a href="${esc(WA.link('السلام عليكم، أدور على: ' + inp.value.trim()))}" target="_blank" rel="noopener">اسألينا على واتساب</a>` : ''}</div></li>`;
    list.hidden = false; inp.setAttribute('aria-expanded', 'true'); act = -1; inp.removeAttribute('aria-activedescendant');
  };
  const mark = () => {
    $$('[role=option]', list).forEach((o, k) => o.setAttribute('aria-selected', k === act));
    if (act >= 0) { const id = `${list.id}-${act}`; inp.setAttribute('aria-activedescendant', id); document.getElementById(id).scrollIntoView({ block: 'nearest' }); }
  };
  inp.addEventListener('input', draw);
  inp.addEventListener('focus', () => {
    if (inp.id === 'heroQ' && innerWidth < 761) { const top = inp.getBoundingClientRect().top; if (top > 140) window.scrollBy({ top: top - 130, behavior: RM.matches ? 'auto' : 'smooth' }); }
    if (inp.value.trim().length >= 2) draw();
  });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!list.hidden) { e.preventDefault(); e.stopPropagation(); close(); } return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (list.hidden) draw(); if (!opts.length || list.hidden) return; e.preventDefault();
      act = e.key === 'ArrowDown' ? (act + 1) % opts.length : (act <= 0 ? opts.length - 1 : act - 1); mark();
    }
    if (e.key === 'Enter' && act >= 0 && !list.hidden) { e.preventDefault(); go(opts[act].h); }
  });
  list.addEventListener('mousedown', e => e.preventDefault());
  list.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) go(o.dataset.h); else if (e.target.closest('a')) close(); });
  inp.addEventListener('blur', () => setTimeout(close, 150));
  inp.form.addEventListener('submit', e => { e.preventDefault(); close(); inp.blur(); $('#q').value = inp.value; location.hash = 'search'; doSearch(); });
}
function initHeaderSearch() {
  const hs = $('#hSearch'), hero = $('#heroSearch');
  let heroVis = true;
  const upd = () => {
    const v = document.body.dataset.view, on = v !== 'search' && (v !== 'home' || !heroVis);
    if (!on && hs.contains(document.activeElement)) return;
    hs.hidden = !on; document.body.classList.toggle('hs-on', on);
  };
  if ('IntersectionObserver' in window && hero) new IntersectionObserver(([en]) => { heroVis = en.isIntersecting; upd(); }, { rootMargin: '-70px 0px 0px 0px' }).observe(hero);
  else heroVis = false;
  window.addEventListener('hashchange', () => requestAnimationFrame(upd)); $('#hQ').addEventListener('blur', () => setTimeout(upd, 160)); upd();
  combo($('#hQ'), $('#hSug')); combo($('#heroQ'), $('#heroSug'));
}

/* شريط تمرير: أزرار السابق/التالي + خط التقدّم */
function initRail(el) {
  if (!el || el.dataset.rail) return; el.dataset.rail = '1';
  const box = document.createElement('div'); box.className = 'rail-box'; el.before(box); box.append(el);
  box.insertAdjacentHTML('beforeend', `<button type="button" class="rail-btn prev" aria-label="السابق" tabindex="-1"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>
   <button type="button" class="rail-btn next" aria-label="التالي" tabindex="-1"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>
   <div class="rail-prog" aria-hidden="true"><i></i></div>`);
  const prev = $('.prev', box), next = $('.next', box), bar = $('.rail-prog i', box);
  const dir = () => getComputedStyle(el).direction === 'rtl' ? -1 : 1;
  const upd = () => {
    const max = el.scrollWidth - el.clientWidth, x = Math.abs(el.scrollLeft);
    box.classList.toggle('no-ovf', max <= 2);
    const f = max > 2 ? Math.min(1, x / max) : 0, vis = max > 2 ? el.clientWidth / el.scrollWidth : 1;
    bar.style.width = (vis * 100) + '%'; bar.style.insetInlineStart = (f * (1 - vis) * 100) + '%';
    prev.disabled = x <= 2; next.disabled = x >= max - 2;
  };
  const step = s => el.scrollBy({ left: s * dir() * el.clientWidth * .8, behavior: RM.matches ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
  el.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(upd).observe(el); else window.addEventListener('resize', upd);
  upd(); el._railUpd = upd;
}

/* صفحة الباقة: مشاركة، نسخ، باقات قريبة */
function similar(b) {
  return K.bouquets.filter(x => x.id !== b.id).map(x => [x, x.occasions.filter(o => b.occasions.includes(o)).length + (x.palette === b.palette ? 2 : 0) + (x.wrap === b.wrap ? .5 : 0)])
    .sort((a, c) => c[1] - a[1]).slice(0, 4).map(([x]) => x);
}
function copyText(t, done) {
  const fall = () => { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select(); try { document.execCommand('copy'); toast(done); } catch (e) { toast(t); } ta.remove(); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t).then(() => toast(done), fall); else fall();
}
function shareBouquet(b) {
  const url = location.href.split('#')[0] + '#bouquet-' + b.id;
  const data = { title: `${b.name} — ${C.STORE_NAME}`, text: `شوفي باقة «${b.name}» من ${C.STORE_NAME} 🌷`, url };
  if (navigator.share) navigator.share(data).catch(() => { }); else copyText(url, 'انسخ رابط الباقة');
}

/* شريط الطلب الثابت بالجوال: يطلع بعد ما تنزل عن أزرار الطلب، ويختفي عند النموذج */
function updBuyBar() {
  const bar = $('#buyBar'), box = $('.buybox'); if (!bar || !box) { document.body.classList.remove('buy-on', 'box-on'); return; }
  const f = $('#orderHead').getBoundingClientRect(), s = $('.similar')?.getBoundingClientRect();
  const on = document.body.dataset.view === 'bouquet' && box.getBoundingClientRect().bottom < 120 && (f.top > innerHeight * .7 || !!(s && s.top < innerHeight * .5));
  bar.hidden = !on; document.body.classList.toggle('buy-on', on);
  document.body.classList.toggle('box-on', document.body.dataset.view === 'bouquet' && box.getBoundingClientRect().bottom > 0);
}
{ let t = 0; window.addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; updBuyBar(); }); }, { passive: true }); window.addEventListener('hashchange', () => setTimeout(updBuyBar, 60)); setTimeout(updBuyBar, 60); }

/* زر «نسّقي باقتك» العائم */
const PILL_KEY = 'harayer-pill-x';
function initPill() {
  const pill = $('#bPill'); let gone = false; try { gone = sessionStorage.getItem(PILL_KEY) === '1'; } catch (e) { }
  const upd = () => {
    const v = document.body.dataset.view, h = document.documentElement.scrollHeight - innerHeight;
    pill.hidden = gone || !['home', 'shop'].includes(v) || h <= 0 || scrollY / h < .4;
  };
  $('#bPillX').addEventListener('click', () => { gone = true; try { sessionStorage.setItem(PILL_KEY, '1'); } catch (e) { } upd(); });
  let tk = 0; window.addEventListener('scroll', () => { if (!tk) tk = requestAnimationFrame(() => { tk = 0; upd(); }); }, { passive: true });
  window.addEventListener('hashchange', () => requestAnimationFrame(upd)); upd();
}

/* تصاميمي (تنحفظ في المتصفح، بدون بيانات شخصية) */
const DZK = 'harayer-designs';
const loadDesigns = () => { try { return JSON.parse(localStorage.getItem(DZK) || '[]').filter(d => d && d.palette); } catch (e) { return []; } };
function saveDesign() {
  if (!bs.occasion || !bs.palette || !bs.size || !bs.wrap) return;
  const d = { occasion: bs.occasion, palette: bs.palette, size: bs.size, wrap: bs.wrap, budget: bs.budget, t: Date.now() };
  const same = x => ['occasion', 'palette', 'size', 'wrap', 'budget'].every(k => x[k] === d[k]);
  const list = [d, ...loadDesigns().filter(x => !same(x))].slice(0, 10);
  try { localStorage.setItem(DZK, JSON.stringify(list)); } catch (e) { }
}
function renderMyDesigns() {
  const list = loadDesigns(), el = $('#myDesigns'); if (!el) return;
  el.hidden = !list.length;
  el.innerHTML = `<h2>تصاميمي</h2>` + (list.length ? `<ul class="mydz">${list.map((d, i) => `<li><span class="dots">${pal(d.palette).colors.slice(0, 3).map(c => `<i style="background:${esc(c)}"></i>`).join('')}</span>
    <span class="mydz-t"><b>${esc(byId(K.occasions, d.occasion)?.label || 'باقة')}</b><small>${esc([pal(d.palette).label, byId(K.sizes, d.size)?.label, wrapOf(d.wrap).label].filter(Boolean).join(' · '))}</small></span>
    <span class="mydz-a"><button type="button" class="btn sm" data-dz-again="${i}">اطلبيها مرة ثانية</button><button type="button" class="link" data-dz-edit="${i}">عدّلي</button><button type="button" class="link danger" data-dz-del="${i}" aria-label="احذفي التصميم">احذفي</button></span></li>`).join('')}</ul>`
    : `<p class="muted small">تصاميمك بتظهر هنا</p>`);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-dz-again],[data-dz-edit],[data-dz-del]'); if (!t) return;
  const list = loadDesigns(), i = +(t.dataset.dzAgain ?? t.dataset.dzEdit ?? t.dataset.dzDel), d = list[i]; if (!d) return;
  if (t.dataset.dzDel != null) { list.splice(i, 1); try { localStorage.setItem(DZK, JSON.stringify(list)); } catch (er) { } renderMyDesigns(); toast('انحذف التصميم'); $('#myDesigns button, #builder button')?.focus(); return; }
  Object.assign(bs, { occasion: d.occasion, palette: d.palette, size: d.size, wrap: d.wrap, budget: d.budget || bs.budget, step: t.dataset.dzAgain != null ? (d.budget ? 4 : 3) : 0 });
  renderBuilder(); $('#builder').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
});

/* فلاتر أكثر: لوحة سفلية على الجوال */
function initFilterSheet() {
  const btn = $('#fMoreBtn'), sh = $('#fSheet'), mq = matchMedia('(max-width: 760px)');
  const open = () => { sh.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); if (mq.matches) { document.body.classList.add('sheet-open'); sh.setAttribute('aria-modal', 'true'); $('#fSheetX').focus(); } };
  const close = (back = true) => { sh.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('sheet-open'); sh.removeAttribute('aria-modal'); if (back) btn.focus(); };
  btn.addEventListener('click', () => sh.classList.contains('open') ? close() : open());
  $('#fSheetX').addEventListener('click', () => close());
  $('#fShow').addEventListener('click', () => { close(false); $('#resultCount').scrollIntoView({ block: 'center' }); $('#shopGrid a')?.focus({ preventScroll: true }); });
  $('#fClear').addEventListener('click', () => { Object.assign(filt, { occ: 'all', col: 'all', bud: 'all', for: 'all' }); renderShop(); syncShopHash(); $('#fClear').focus(); });
  sh.addEventListener('click', e => { if (e.target === sh) close(); });
  sh.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab' || !mq.matches) return;
    const f = $$('button:not([disabled]),a[href],input,select', sh).filter(x => x.offsetParent); if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });
  window.addEventListener('hashchange', () => { if (sh.classList.contains('open') && !location.hash.startsWith('#shop')) close(false); });
}

/* ═════════ المرحلة ٢ (مطفية بالإعدادات) ═════════ */
function renderCampaign() {
  const el = $('#campaign'), t = todayISO();
  const c = (C.CAMPAIGNS || []).find(x => x && x.title && (!x.from || x.from <= t) && (!x.to || x.to >= t));
  el.hidden = !c; if (!c) return;
  el.innerHTML = `<div class="wrap"><a class="camp${c.image ? ' has-img' : ''}" href="${esc(c.link || '#shop')}">${c.image ? `<img src="${esc(c.image)}" alt="" loading="lazy">` : ''}<span><b>${esc(c.title)}</b>${c.line ? `<small>${esc(c.line)}</small>` : ''}</span><span aria-hidden="true">‹</span></a></div>`;
}
function renderFootTrust() {
  const P = C.POLICIES || {}, L = { delivery: 'سياسة التوصيل', exchange: 'الاستبدال والاسترجاع', privacy: 'الخصوصية' };
  $('#footTrust').innerHTML = [C.CR_NUMBER && `<li>مؤسسة حراير الورد، الرقم الوطني الموحد: <span dir="ltr">${esc(C.CR_NUMBER)}</span></li>`, C.VAT_NUMBER && `<li>الرقم الضريبي: <span dir="ltr">${esc(C.VAT_NUMBER)}</span></li>`,
    ...Object.keys(L).filter(k => P[k]).map(k => `<li><details><summary>${L[k]}</summary><p>${esc(P[k])}</p></details></li>`)].filter(Boolean).join('');
}
const RB = C.ROSES_BY_COUNT || {}, ROSES_ON = !!(RB.enabled && (RB.flowers || []).length);
const rs = { f: 0, color: '', count: 0, wrap: '' };
const COLOR_HEX = { 'أحمر': '#B0172A', 'وردي': '#F2A7BE', 'وردي غامق': '#D6587E', 'فوشي': '#D81B7A', 'بنفسجي': '#7B4AA0', 'ليلكي': '#C3A6D8', 'أبيض': '#F7F3EC', 'أصفر': '#F4C430', 'برتقالي': '#F08A24', 'خوخي': '#F6B59A' };
function renderRoses() {
  const el = $('#rosesBox'); if (!ROSES_ON) { el.innerHTML = ''; return; }
  const fl = RB.flowers[rs.f] || RB.flowers[0];
  if (!fl.colors.includes(rs.color)) rs.color = fl.colors[0];
  if (!fl.counts.includes(rs.count)) rs.count = fl.counts[0];
  if (!rs.wrap) rs.wrap = K.wraps[0].id;
  const price = (fl.prices || {})[rs.count], ph = (fl.photos || {})[rs.color];
  const opt = (k, v, lbl, on) => `<button type="button" class="chip" data-rs="${k}" data-v="${esc(v)}" aria-pressed="${on}">${lbl}</button>`;
  el.innerHTML = `<div class="split"><div class="rs-pic">${ph ? `<img src="${esc(ph)}" alt="${esc(fl.label + ' ' + rs.color)}">` : `<div class="rs-sw" style="background:${esc(COLOR_HEX[rs.color] || '#E4D6C6')}" role="img" aria-label="لون ${esc(rs.color)}"></div>`}</div>
   <div><div class="filter-label">نوع الورد</div><div class="filters">${RB.flowers.map((f, i) => opt('f', i, esc(f.label), i === rs.f)).join('')}</div>
   <div class="filter-label">اللون</div><div class="filters">${fl.colors.map(c => opt('color', c, `<i class="dot" style="background:${esc(COLOR_HEX[c] || '#ccc')}"></i>${esc(c)}`, c === rs.color)).join('')}</div>
   <div class="filter-label">العدد</div><div class="filters">${fl.counts.map(n => opt('count', n, n.toLocaleString('ar-SA') + ' وردة', n === rs.count)).join('')}</div>
   <div class="filter-label">التغليف</div><div class="filters">${K.wraps.map(w => opt('wrap', w.id, esc(w.label), w.id === rs.wrap)).join('')}</div>
   <p class="price" style="font-size:20px">${price != null ? money(price) : 'اطلبي السعر'}</p>
   <button type="button" class="btn" id="rsSend" style="width:100%">اطلبيها عبر واتساب</button></div></div>`;
  $('#rsSend').addEventListener('click', () => {
    const msg = [`*طلب ورد بالعدد — ${C.STORE_NAME}* 🌷`, '', `النوع: ${fl.label}`, `اللون: ${rs.color}`, `العدد: ${rs.count}`, `التغليف: ${wrapOf(rs.wrap).label}`, `السعر المعروض: ${price != null ? money(price) : 'أرجو تأكيد السعر'}`, '', 'أرجو تأكيد التوفر والموعد.'].join('\n');
    if (WA.ready()) window.open(WA.link(msg), '_blank', 'noopener') || (location.href = WA.link(msg)); else toast('التواصل عبر واتساب بيتفعّل قريبًا 🌷');
  });
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-rs]'); if (!c) return;
  const k = c.dataset.rs; rs[k] = k === 'f' || k === 'count' ? +c.dataset.v : c.dataset.v; renderRoses();
  $(`[data-rs="${k}"][data-v="${CSS.escape(c.dataset.v)}"]`)?.focus();
});
if (ROSES_ON && !K.sections.some(x => x.id === 'roses')) K.sections.splice(1, 0, { id: 'roses', icon: 'flower', name: 'جوري بالعدد', note: 'اختاري النوع واللون والعدد', go: '#roses' });

/* بنرات الفيديو (الأقسام وغيرها) */
function initVidBanners() {
  const vids = [];
  $$('.vid-banner[data-vid]').forEach(b => {
    const k = b.dataset.vid, src = (matchMedia('(min-width: 900px)').matches && C[k + '_VIDEO_WIDE']) || C[k + '_VIDEO'], poster = C[k + '_POSTER'] || '';
    if (!src) return;
    b.hidden = false; b.nextElementSibling?.classList.contains('vb-alt') && (b.nextElementSibling.hidden = true);
    const auto = !RM.matches;
    $('.vb-media', b).innerHTML = `<video muted loop playsinline preload="none" ${poster ? `poster="${esc(poster)}"` : ''} aria-hidden="true"><source src="${esc(src)}" type="video/mp4"></video>`;
    if (C[k + '_LABEL']) b.insertAdjacentHTML('beforeend', `<span class="vid-label">${esc(C[k + '_LABEL'])}</span>`);
    const v = $('video', b); if (auto) vids.push(v);
  });
  if (!vids.length) return;
  if (!('IntersectionObserver' in window)) { vids.forEach(v => v.play().catch(() => { })); return; }
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => { }) : e.target.pause()), { threshold: .2 });
  vids.forEach(v => io.observe(v));
}

/* المجموعات: VIP • النادرة • المواجيب • بوكس القهوة */
const mz = { amount: {}, color: {}, photo: {}, phrase: {} };
const colColor = it => byId(it.colors, mz.color[it.id]) || it.colors[0];
const colPhrase = it => mz.phrase[it.id] ?? it.phraseDefault;
function renderCollection(id) {
  const c = K.collections[id], el = $('#colBox'), isMoney = !!c.amounts;
  const amt = it => mz.amount[it.id] ?? c.amounts?.[0];
  const photoCard = it => {
    const col = colColor(it), ph = colPhrase(it);
    const list = it.photos.filter(p => !p.color || p.color === col.id), cur = list[mz.photo[it.id] || 0] || list[0];
    return `<article class="col-card col-wide" id="${esc(it.id)}">
    <div class="col-media"><div class="col-ph"><img src="${esc(cur.src)}" alt="${esc(cur.alt)}"><span class="kind">${kindLabel(cur.kind)}</span></div>
     ${list.length > 1 ? `<div class="col-thumbs" role="group" aria-label="صور ${esc(it.name)}">${list.map((p, i) => `<button type="button" data-cph="${esc(it.id)}" data-v="${i}" aria-pressed="${p === cur}" aria-label="صورة ${(i + 1).toLocaleString('ar-SA')}"><img src="${esc(p.src)}" alt=""></button>`).join('')}</div>` : ''}</div>
    <div class="col-bd">
     <span class="col-badge">${esc(c.badge)}</span>
     <h2>${esc(it.name)}</h2>
     <p>${esc(it.desc)}</p>
     ${(it.details || []).length ? `<ul class="col-det">${it.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
     <h3 class="col-lbl">لون البوكس</h3>
     <div class="col-opts" role="group" aria-label="لون البوكس">${it.colors.map(o => `<button type="button" class="chip col-sw" data-ccol="${esc(it.id)}" data-v="${esc(o.id)}" aria-pressed="${o.id === col.id}"><i style="background:${esc(o.hex)}"></i>${esc(o.label)}</button>`).join('')}</div>
     ${it.phrases ? `<h3 class="col-lbl">العبارة على الأكواب <span class="muted">(اختياري)</span></h3>
     <div class="col-opts" role="group" aria-label="العبارة على الأكواب">${K.designs.cupStickers.map(x => `<button type="button" class="chip" data-cphr="${esc(it.id)}" data-v="${esc(x.label)}" aria-pressed="${x.label === ph}">${esc(x.label)}</button>`).join('')}</div>
     ${ph !== it.phraseDefault ? `<p class="small muted">الصورة على عبارة «${esc(it.phraseDefault)}»، وطلبك بيكون على «${esc(ph)}».</p>` : ''}` : ''}
     <p class="col-price">${money(it.price)}</p>
     <button type="button" class="btn" data-col-order="${esc(id)}:${esc(it.id)}"><svg width="18" height="18"><use href="#i-wa"/></svg>اطلبيه عبر واتساب</button>
    </div></article>`;
  };
  const card = it => {
    if (it.photos) return photoCard(it);
    const a = isMoney ? amt(it) : 0, total = (it.price || 0) + a;
    return `<article class="col-card${it.sold ? ' sold' : ''}" id="${esc(it.id)}">
    ${it.img ? `<div class="col-ph"><img src="${esc(it.img)}" alt="${esc(it.name)}" loading="lazy"></div>` : ''}
    <div class="col-bd">
     <span class="col-badge">${esc(it.sold ? 'انباعت' : it.badge || c.badge)}</span>
     <h2>${esc(it.name)}</h2>
     <p>${esc(it.desc)}</p>
     ${(it.details || []).length ? `<ul class="col-det">${it.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
     ${isMoney ? `<div class="col-amt" role="group" aria-label="مبلغ المواجيب">${c.amounts.map(v => `<button type="button" class="chip" data-mz="${esc(it.id)}" data-v="${v}" aria-pressed="${v === a}">${v.toLocaleString('ar-SA')} ريال</button>`).join('')}</div>
      <p class="col-sum">الباقة ${money(it.price)} + المبلغ ${money(a)} = <b>${money(total)}</b></p>` : `<p class="col-price">${it.price == null ? 'اسألي عن السعر' : money(it.price)}</p>`}
     ${it.sold ? '<p class="small muted">هالقطعة انباعت وما تتكرر.</p>' : it.link ? `<a class="btn" href="${esc(it.link)}">التفاصيل والطلب</a>` : `<button type="button" class="btn" data-col-order="${esc(id)}:${esc(it.id)}"><svg width="18" height="18"><use href="#i-wa"/></svg>اطلبيها عبر واتساب</button>`}
    </div></article>`;
  };
  el.innerHTML = `<p class="crumb"><a href="#sections">الأقسام</a> ‹ ${esc(c.title)}</p>
   <h1>${esc(c.title)}</h1><p class="muted lead-p">${esc(c.lead)}</p>
   ${c.note ? `<p class="col-note">${esc(c.note)}</p>` : ''}
   <div class="col-grid">${c.items.map(card).join('')}</div>
   ${c.special ? `<div class="col-special"><p>${esc(c.special)}</p><button type="button" class="btn ghost" data-col-order="${esc(id)}:special">تواصلي معنا</button></div>` : ''}`;
}
document.addEventListener('click', e => {
  const m = e.target.closest('[data-mz]');
  if (m) { mz.amount[m.dataset.mz] = +m.dataset.v; const id = location.hash.slice(5); renderCollection(id); $(`[data-mz="${m.dataset.mz}"][data-v="${m.dataset.v}"]`)?.focus(); return; }
  const op = e.target.closest('[data-ccol],[data-cph],[data-cphr]');
  if (op) {
    const d = op.dataset, k = d.ccol ? 'ccol' : d.cph ? 'cph' : 'cphr', v = d.v;
    if (k === 'ccol') { mz.color[d.ccol] = v; mz.photo[d.ccol] = 0; }
    else if (k === 'cph') mz.photo[d.cph] = +v;
    else mz.phrase[d.cphr] = v;
    renderCollection(location.hash.slice(5));
    $(`[data-${k}="${d[k]}"][data-v="${v}"]`)?.focus({ preventScroll: true }); return;
  }
  const b = e.target.closest('[data-col-order]'); if (!b) return;
  const [cid, iid] = b.dataset.colOrder.split(':'), c = K.collections[cid], it = c.items.find(x => x.id === iid);
  let lines;
  if (!it) lines = [`السلام عليكم، أبي تنسيق خاص من «${c.title}» في ${C.STORE_NAME} 🌷`, 'الفكرة: ', 'المناسبة والتاريخ: '];
  else if (it.photos) {
    lines = [`*طلب ${c.title} — ${C.STORE_NAME}* 🌷`, '', `المنتج: ${it.name}`, `اللون: ${colColor(it).label}`];
    if (it.phrases) lines.push(`العبارة على الأكواب: «${colPhrase(it)}»`);
    if (it.price != null) lines.push(`السعر: ${money(it.price)}`);
    lines.push('', 'التاريخ: ', 'عدد الضيوف: ', '', it.price == null ? 'أرجو إرسال السعر وتأكيد التوفر.' : 'أرجو تأكيد التوفر والموعد.');
  } else {
    lines = [`*طلب من ${c.title} — ${C.STORE_NAME}* 🌷`, '', `الباقة: ${it.name}`, it.price == null ? 'أرجو إرسال السعر.' : `سعر الباقة: ${money(it.price)}`];
    if (c.amounts) { const a = mz.amount[it.id] ?? c.amounts[0]; lines.push(`مبلغ المواجيب: ${money(a)}`, `الإجمالي: ${money(it.price + a)}`); }
    if (cid === 'rare') lines.push('(قطعة نادرة — صُنعت مرة وحدة)');
    if (cid === 'vip') lines.push('', 'تاريخ المناسبة: ', 'المكان: ');
    lines.push('', 'أرجو تأكيد التوفر والموعد.');
  }
  const msg = lines.join('\n');
  if (WA.ready()) window.open(WA.link(msg), '_blank', 'noopener') || (location.href = WA.link(msg)); else toast('التواصل عبر واتساب بيتفعّل قريبًا 🌷');
});

/* ───── تشغيل ───── */

$('#menuBtn').addEventListener('click', () => { const n = $('#nav'); const o = n.classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', o); });
applyConfig(); renderHome(); initJourney(); renderSections(); renderShop(); initHeaderSearch(); initFilterSheet(); initPill(); initVidBanners();
$$('#occRail,#peopleRail,#catRail,#heritageRail').forEach(initRail); if (C.SHOW_DABSH) renderDabsh(); updBadge(); updFavBadge(); renderDbar();
setInterval(() => { if (C.SAME_DAY_CUTOFF) renderDbar(); }, 60000);
$('#q').addEventListener('input', doSearch); doSearch();
window.addEventListener('hashchange', route); route();
$('#trialBar').hidden = !C.TRIAL_MODE;
if (C.TRIAL_MODE && PAY.mode !== 'server') { // مبدّل نسختي الدفع، للتجربة بس
  $('#trialBar').insertAdjacentHTML('beforeend', `<span class="tb-sw" role="group" aria-label="نسخة الدفع">الدفع: ${[['1', 'whatsapp', 'واتساب'], ['2', 'salla', 'سلة']].map(([n, m, t]) => `<button type="button" data-pay="${n}" aria-pressed="${PAY.mode === m}">${t}</button>`).join('')}</span>`);
  $('#trialBar').addEventListener('click', e => { const b = e.target.closest('[data-pay]'); if (b) location.href = `?pay=${b.dataset.pay}${location.hash}`; });
}
window.APP = { esc, byId, pal, money, card, lineTotal, addToCart, cart: () => cart.map(i => ({ ...i })) };
}
