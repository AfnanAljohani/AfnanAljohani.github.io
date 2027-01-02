/* واتساب — كل منطق الرقم والروابط هنا. الرقم نفسه يُكتب في config.js فقط */
(function () {
  const C = window.STORE_CONFIG;

  // يرجّع الرقم إذا كان صحيح (سعودي بصيغة دولية 9665XXXXXXXX) أو "" إذا فاضي/غلط
  function number() {
    let n = String(C.WHATSAPP_NUMBER || '').replace(/[^\d]/g, '');
    if (n.startsWith('00')) n = n.slice(2);
    if (n.startsWith('05') && n.length === 10) n = '966' + n.slice(1); // لو انكتب محلي
    return /^9665\d{8}$/.test(n) ? n : '';
  }
  const ready = () => !!number();

  // وقت التجربة: كل رسالة طلب يكون أولها «طلب تجريبي»
  const mark = t => C.TRIAL_MODE && t && !t.startsWith("(تجربة") ? "(تجربة للموقع، مو طلب حقيقي)\n" + t : t;
  // الإيموجي في ترويسة رسائلنا يطلع رمز خربان على بعض الأجهزة، فنشيله منها ومن سطر السلام. كلام الزبونة ما ينلمس
  const clean = t => String(t || '').split('\n').map(l => /^(\*|السلام عليكم|شوفي)/.test(l) ? l.replace(/\s*[\u{1F000}-\u{1FFFF}\u2615]/gu, '') : l).join('\n');
  function link(text) {
    text = mark(clean(text));
    const n = number();
    if (!n) return '';
    // مو wa.me: تحويله يكسر الإيموجي اللي تكتبه الزبونة في الكرت
    return 'https://api.whatsapp.com/send?phone=' + n + (text ? '&text=' + encodeURIComponent(text) : '');
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { }
    try { // بديل للمتصفحات اللي ترفض الحافظة
      const t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
    } catch (e) { return false; }
  }

  // أزرار إجراء ملخص الطلب: إرسال عبر واتساب أو نسخ
  function actions(text, label) {
    const wrap = document.createElement('div');
    wrap.className = 'actions';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button'; copyBtn.className = 'btn ghost'; copyBtn.textContent = 'نسخ تفاصيل الطلب';
    copyBtn.addEventListener('click', async () => {
      const ok = await copy(mark(text));
      window.toast(ok ? 'انسخت التفاصيل ✓' : 'ما قدرت أنسخ، حدّدي النص وانسخيه يدويًا');
    });
    if (ready()) {
      const a = document.createElement('a');
      a.className = 'btn'; a.href = link(text); a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = '<svg width="20" height="20"><use href="#i-wa"/></svg>';
      a.append(document.createTextNode(label || 'أرسلي الطلب عبر واتساب'));
      wrap.append(a, copyBtn);
    } else {
      wrap.append(copyBtn);
      const n = document.createElement('p');
      n.className = 'notice'; n.style.width = '100%';
      n.textContent = 'التواصل عبر واتساب بيتفعّل قريبًا. انسخي التفاصيل واحتفظي فيها لين يتفعّل.';
      wrap.append(n);
    }
    return wrap;
  }

  window.WA = { mark, number, ready, link, copy, actions };
})();
