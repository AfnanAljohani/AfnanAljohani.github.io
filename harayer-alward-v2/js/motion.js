/* حراير الورد — لمسات حركة سينمائية (النسخة ٢). كلها تتوقف مع «تقليل الحركة». */
(function () {
  const RMq = matchMedia('(prefers-reduced-motion: reduce)');
  if (RMq.matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('mo');
  /* العنوان يطلع بعد ما ينفتح الباب */
  const hh = document.querySelector('#s1 .words');
  if (hh) { hh.classList.remove('in'); setTimeout(() => hh.classList.add('in'), 2300); }

  /* ١) ظهور تدريجي للكروت والعناوين وهي تدخل الشاشة */
  const SEL = '.sec-head, #featured .card, .grid .card, .rail > *, .band h2, .review, details, .dz-rail > *';
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const tag = () => {
    document.querySelectorAll(SEL).forEach(el => {
      if (el.classList.contains('rv') || el.closest('#s1')) return;
      const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty('--d', ((sib % 4) * 70) + 'ms');
      el.classList.add('rv');
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92 && r.bottom > 0) requestAnimationFrame(() => el.classList.add('in'));
      else io.observe(el);
    });
  };
  let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(tag, 60); }).observe(document.body, { childList: true, subtree: true });
  addEventListener('load', tag); tag();

  /* ٢) خط تقدّم القراءة فوق الصفحة */
  const bar = document.createElement('div'); bar.className = 'mo-bar'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
  let ticking = false;
  const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; ticking = false; };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true }); upd();

  /* ٣) عدّاد الباقات يعدّ لما يبان */
  const cnt = document.getElementById('allCount');
  if (cnt) {
    const go = () => {
      const n = parseInt((cnt.textContent.match(/[\d٠-٩]+/) || ['0'])[0].replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10);
      if (!n) return; const t0 = performance.now(), D = 1100;
      const step = now => { const p = Math.min(1, (now - t0) / D), v = Math.round(n * (1 - Math.pow(1 - p, 3)));
        cnt.textContent = v.toLocaleString('ar-SA') + ' باقة'; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const cio = new IntersectionObserver(es => { if (es[0].isIntersecting) { cio.disconnect(); setTimeout(go, 150); } }, { threshold: 0.6 });
    setTimeout(() => cio.observe(cnt), 400);
  }

  /* ٤) لمعة على الكرت يلحق مكان الإصبع/الماوس */
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });
})();
