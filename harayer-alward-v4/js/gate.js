/* مقطع بداية الموقع: فوق كل شي بعرض الشاشة، والهيدر شفاف فوقه. الإعدادات في config.js (GATE_*) */
(() => {
  const C = window.STORE_CONFIG, el = document.getElementById('gate'); if (!el || !C.GATE_VIDEO) return;
  const big = matchMedia('(min-width: 900px)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const v = el.querySelector('video'), play = el.querySelector('#gatePlay'), snd = el.querySelector('#gateSound'), bar = el.querySelector('.gate-bar i'), top = document.querySelector('.top');
  el.hidden = false; document.body.classList.add('has-gate');
  v.poster = big ? C.GATE_POSTER_WIDE : C.GATE_POSTER; const net = navigator.connection || {}, slow = net.saveData || /2g|3g/.test(net.effectiveType || '') || (net.downlink && net.downlink < 4);
  const light = big && C.GATE_VIDEO_WIDE ? C.GATE_VIDEO_WIDE : C.GATE_VIDEO, hd = big ? C.GATE_VIDEO_WIDE_HD : C.GATE_VIDEO_HD;
  v.src = !slow && hd ? hd : light;
  // لو الواضح ما اشتغل على الجهاز نرجع للخفيف
  v.addEventListener('error', () => { if (!v.src.endsWith(light)) { v.src = light; if (!byHand) go(); } });
  v.muted = true; v.loop = true;
  let byHand = still; // وقفتها الزبونة بنفسها (أو جهازها مفعّل «تقليل الحركة»)
  const ic = { play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>', on: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', off: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="m17 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' };
  const set = (b, i, label) => { b.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">${ic[i]}</svg>`; b.setAttribute('aria-label', label); };
  const sync = () => { set(play, v.paused ? 'play' : 'pause', v.paused ? 'شغّلي المقطع' : 'أوقفي المقطع'); set(snd, v.muted ? 'off' : 'on', v.muted ? 'شغّلي الصوت' : 'اكتمي الصوت'); };
  const go = () => v.play().catch(() => { }).then(sync);
  play.addEventListener('click', () => { byHand = !v.paused; byHand ? v.pause() : go(); });
  snd.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted && v.paused) { byHand = false; go(); } sync(); });
  ['play', 'pause', 'volumechange'].forEach(e => v.addEventListener(e, sync)); sync();

  // الشاشة العريضة تقص المقطع من فوق وتحت، فنحرّك مكان القص مع كل لقطة. وعند الشعار نذوّب أطرافه مع اللون
  const CUTS = C.GATE_FOCUS || [], end = (big ? C.GATE_LOGO_AT_WIDE : C.GATE_LOGO_AT) || 1e9;
  const frame = () => {
    const t = v.currentTime; if (v.duration) bar.style.transform = `scaleX(${t / v.duration})`;
    el.classList.toggle('logo', t >= end);
    if (big) { const c = [...CUTS].reverse().find(x => t >= x[0]); if (c) v.style.objectPosition = `50% ${c[1]}%`; }
  };
  const loop = () => { frame(); v.requestVideoFrameCallback(loop); };
  if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(loop); else v.addEventListener('timeupdate', frame);
  frame();

  // الهيدر: شفاف فوق المقطع، ويرجع لونه العادي بعد ما تنزلين
  const size = () => document.documentElement.style.setProperty('--toph', top.offsetHeight + 'px');
  const over = () => document.body.classList.toggle('gate-top', document.body.dataset.view === 'home' && el.getBoundingClientRect().bottom > top.offsetHeight + 230);
  size(); over(); addEventListener('resize', () => { size(); over(); }); addEventListener('scroll', over, { passive: true }); addEventListener('hashchange', () => setTimeout(over, 0));
  new MutationObserver(over).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  new IntersectionObserver(([e]) => { if (byHand) return; e.isIntersecting ? go() : v.pause(); }, { threshold: .15 }).observe(el);
})();
