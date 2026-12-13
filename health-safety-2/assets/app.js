(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var L = ["A", "B", "C", "D"];

  function pair(en, ar, tag) {
    tag = tag || "div";
    return '<' + tag + ' class="pair"><div class="en">' + en + '</div><div class="ar">' + ar + '</div></' + tag + '>';
  }
  function badge(p) {
    return p === "mid" ? '<span class="badge mid">MID · ميد</span>' : '<span class="badge final">FINAL · فاينل</span>';
  }

  /* ---------------- routing ---------------- */
  function route() {
    var id = (location.hash || "#home").slice(1);
    if (!document.getElementById(id) || !$("#" + id).classList.contains("page")) id = "home";
    $$("section.page").forEach(function (s) { s.classList.toggle("on", s.id === id); });
    $$("#nav a").forEach(function (a) { a.classList.toggle("on", a.dataset.p === id); });
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  /* ---------------- dates / countdown ---------------- */
  var DATES = [
    { cls: "o", en: "Midterm Exam", ar: "اختبار الميد ترم", d: "2026-12-08T13:00:00+03:00", day: 8, wd: "الثلاثاء · Tuesday · 1:00 PM" },
    { cls: "", en: "Safety Assignment", ar: "تسليم واجب السلامة", d: "2026-12-08T23:59:00+03:00", day: 8, wd: "الثلاثاء · Tuesday · Due date" },
    { cls: "d", en: "Final Exam", ar: "الاختبار النهائي", d: "2026-12-15T13:00:00+03:00", day: 15, wd: "الثلاثاء · Tuesday · 1:00 PM" },
    { cls: "b", en: "Practical Submission", ar: "تسليم العملي", d: "2026-12-17T23:59:00+03:00", day: 17, wd: "الخميس · Thursday · Due date" }
  ];
  function renderDates() {
    $("#dates").innerHTML = DATES.map(function (x, i) {
      return '<div class="date-card ' + x.cls + '"><div class="top">' + x.ar + ' · ' + x.en + '</div>' +
        '<div class="day">' + x.day + '</div><div class="wd">ديسمبر · DEC 2026</div><div class="wd">' + x.wd + '</div>' +
        '<div class="cd" id="cd' + i + '"></div></div>';
    }).join("");
    tick();
    setInterval(tick, 30000);
  }
  function tick() {
    var now = Date.now();
    DATES.forEach(function (x, i) {
      var el = $("#cd" + i), ms = new Date(x.d).getTime() - now;
      if (ms <= 0) { el.textContent = "انتهى · Done ✔"; el.classList.add("past"); return; }
      var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
      el.textContent = d > 0 ? ("باقي " + d + " يوم و " + h + " ساعة · " + d + "d " + h + "h left")
                             : ("باقي " + h + " ساعة و " + m + " دقيقة · " + h + "h " + m + "m");
    });
  }

  /* ---------------- summary ---------------- */
  function ptsHTML(points) {
    return '<ul class="pts">' + points.map(function (p) { return '<li>' + pair(p[0], p[1]) + '</li>'; }).join("") + '</ul>';
  }
  function stepsHTML(steps) {
    return '<ol class="steps">' + steps.map(function (p) { return '<li>' + pair(p[0], p[1]) + '</li>'; }).join("") + '</ol>';
  }
  function tableHTML(t) {
    var h = '<div class="tbl"><table><thead><tr>' + t.head.map(function (c) { return '<th>' + pair(c[0], c[1]) + '</th>'; }).join("") + '</tr></thead><tbody>';
    h += t.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + pair(c[0], c[1]) + '</td>'; }).join("") + '</tr>'; }).join("");
    return h + '</tbody></table></div>';
  }
  function defsHTML(defs) {
    return '<div class="defs">' + defs.map(function (d) {
      return '<div class="def"><div class="term"><span class="en">' + d[0] + '</span><span class="ar">' + d[1] + '</span></div>' + pair(d[2], d[3]) + '</div>';
    }).join("") + '</div>';
  }
  function blockHTML(b) {
    var h = "";
    if (b.defs) h += defsHTML(b.defs);
    if (b.points) h += ptsHTML(b.points);
    if (b.steps) h += stepsHTML(b.steps);
    if (b.formula) h += '<div class="formula">' + pair(b.formula[0], b.formula[1]) + '</div>';
    if (b.table) h += tableHTML(b.table);
    if (b.note) h += '<div class="note">' + pair(b.note[0], b.note[1]) + '</div>';
    if (b.after && WIDGETS[b.after]) h += WIDGETS[b.after]();
    return h;
  }
  var WIDGETS = {
    hira: function () {
      var sev = [["1", "No impact", "لا تأثير"], ["2", "Minor and temporary impact", "تأثير بسيط ومؤقت"], ["3", "Minor but permanent impact", "تأثير بسيط لكن دائم"], ["4", "Major impact", "تأثير كبير"], ["5", "Major impact with health consequences and/or breach of legislation", "تأثير كبير مع عواقب صحية و/أو مخالفة للأنظمة"]];
      var lik = [["1", "Rare", "نادر"], ["2", "Unlikely", "غير مرجح"], ["3", "Probable", "محتمل"], ["4", "Very likely", "محتمل جدًا"], ["5", "Certain", "مؤكد"]];
      var h = '<h4>' + pair("Severity (consequence if it happens)", "الشدة (العاقبة لو صار الحدث)") + '</h4>';
      h += '<div class="tbl"><table><tr><th>Score</th><th>' + pair("Severity", "الشدة") + '</th></tr>' + sev.map(function (r) { return '<tr><td style="text-align:center;font-weight:800">' + r[0] + '</td><td>' + pair(r[1], r[2]) + '</td></tr>'; }).join("") + '</table></div>';
      h += '<div class="note">' + pair("Choose severity based on the CONSEQUENCE — not on the hazard name. Ask: if the event happens, how serious could it be?", "اختاري الشدة حسب العاقبة — مو حسب اسم الخطر. اسألي نفسك: لو صار الحدث، قد إيش ممكن يكون خطير؟") + '</div>';
      h += '<h4>' + pair("Likelihood (how likely to occur)", "الاحتمالية (قد إيش ممكن يصير)") + '</h4>';
      h += '<div class="tbl"><table><tr><th>Score</th><th>' + pair("Likelihood", "الاحتمالية") + '</th></tr>' + lik.map(function (r) { return '<tr><td style="text-align:center;font-weight:800">' + r[0] + '</td><td>' + pair(r[1], r[2]) + '</td></tr>'; }).join("") + '</table></div>';
      h += '<div class="formula">' + pair("Risk Score = Severity × Likelihood", "درجة المخاطرة = الشدة × الاحتمالية") + '</div>';
      h += '<h4>' + pair("Risk Matrix", "مصفوفة المخاطر") + '</h4><div class="tbl"><table class="matrix" dir="ltr"><tr><th>L \\ S</th>';
      for (var s = 1; s <= 5; s++) h += '<th>' + s + '</th>';
      h += '</tr>';
      for (var l = 1; l <= 5; l++) {
        h += '<tr><th>' + l + '</th>';
        for (s = 1; s <= 5; s++) { var v = l * s; h += '<td class="' + (v <= 7 ? "lo" : v <= 15 ? "me" : "hi") + '">' + v + '</td>'; }
        h += '</tr>';
      }
      h += '</table></div><div class="legend"><span class="lo">Low 1–7 · منخفضة</span><span class="me">Medium 8–15 · متوسطة</span><span class="hi">High 16–25 · عالية</span></div>';
      h += '<h4>' + pair("Practical example — AI Computer Lab", "مثال عملي — معمل الحاسب للذكاء الاصطناعي") + '</h4>';
      h += tableHTML({ head: [["Hazard → Consequence", "الخطر ← العاقبة"], ["S × L = Risk → Control", "ش × ح = المخاطرة ← التحكم"]], rows: [
        [["Overloaded power socket → fire / electric shock", "مقبس محمّل زيادة ← حريق / صدمة"], ["5 × 3 = 15 (Medium) → reduce load; suitable sockets & electrical controls", "5 × 3 = 15 (متوسطة) ← تقليل الحمل؛ مقابس وضوابط مناسبة"]],
        [["Damaged power cable → electric shock / fire", "كيبل تالف ← صدمة / حريق"], ["4 × 3 = 12 (Medium) → remove from use; replace/repair by authorized person", "4 × 3 = 12 (متوسطة) ← إيقافه؛ استبداله/إصلاحه من شخص مخوّل"]],
        [["Poor workstation posture → musculoskeletal discomfort", "وضعية جلوس سيئة ← آلام عضلية"], ["3 × 4 = 12 (Medium) → workstation guidance & scheduled breaks", "3 × 4 = 12 (متوسطة) ← إرشادات للمكتب واستراحات"]]
      ]});
      return h;
    },
    bird: function () {
      var lv = [["1", "Death / serious injury", "وفاة / إصابة خطيرة", "#9b1c1c", 22], ["10", "Minor injuries", "إصابات بسيطة", "#d64545", 42], ["30", "Property damage", "تلف ممتلكات", "#f07a3a", 66], ["600", "Near misses", "حوادث وشيكة", "#1a9a96", 92]];
      return '<div class="pyr" dir="ltr">' + lv.map(function (x) {
        return '<div style="background:' + x[3] + ';width:' + x[4] + '%"><span style="font-family:Inter;font-size:1.2rem">' + x[0] + '</span> ' + x[1] + '<small>' + x[2] + '</small></div>';
      }).join("") + '</div>';
    },
    hierarchy: function () {
      var lv = [["Elimination", "الإزالة", "#0f4c55", 100], ["Substitution", "الاستبدال", "#1a9a96", 86], ["Engineering controls", "الضوابط الهندسية", "#6aa6c6", 72], ["Administrative controls", "الضوابط الإدارية", "#f07a3a", 58], ["PPE", "معدات الوقاية", "#d64545", 44]];
      return '<div class="pyr" dir="ltr">' + lv.map(function (x) {
        return '<div style="background:' + x[2] + ';width:' + x[3] + '%">' + x[0] + '<small>' + x[1] + '</small></div>';
      }).join("") + '<div style="background:none;color:var(--muted);font-weight:700">▲ Most effective · الأكثر فعالية &nbsp;&nbsp; ▼ Least effective · الأقل فعالية</div></div>';
    }
  };
  var sumFilter = "mid";
  function renderSummary() { $("#sumList").innerHTML = summaryHTML(sumFilter, false); document.dispatchEvent(new CustomEvent("hs:render", { detail: "summary" })); }
  function summaryHTML(sumFilter, openAll) {
    var list = SUMMARY.filter(function (s) { return sumFilter === "all" || s.part === sumFilter; });
    var lastPart = null, n = 0;
    return list.map(function (s) {
      var head = "";
      if (sumFilter === "all" && s.part !== lastPart) {
        lastPart = s.part; n = 0;
        head = s.part === "mid" ? '<div class="group-h o">' + pair("Midterm part — up to the 5 Nov class", "جزئية الميد ترم — لين كلاس 5 نوفمبر") + '</div>'
                                : '<div class="group-h">' + pair("Final part — after 5 Nov to the end", "جزئية الفاينل — من بعد كلاس 5 نوفمبر لين النهاية") + '</div>';
      }
      n++;
      var body = blockHTML(s);
      if (s.sub) body += s.sub.map(function (b) { return '<h4>' + pair(b.en, b.ar) + '</h4>' + blockHTML(b); }).join("");
      return head + '<details class="sec ' + s.part + '" data-id="' + s.id + '"' + (n === 1 || openAll ? " open" : "") + '><summary><span class="num">' + n + '</span><span class="t">' + pair(s.en, s.ar) + '</span>' + (openAll ? "" : '<button class="done-btn" type="button" data-done="' + s.id + '" title="Mark as done">✓</button>') + '</summary><div class="sec-body">' + body + '</div></details>';
    }).join("");
  }
  $("#sumFilter").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.x) { $$("#sumList details").forEach(function (d) { d.open = b.dataset.x === "open"; }); return; }
    sumFilter = b.dataset.f;
    $$("#sumFilter [data-f]").forEach(function (x) { x.classList.toggle("on", x === b); });
    renderSummary();
  });

  /* ---------------- flashcards ---------------- */
  var deck = [], idx = 0, fcFilter = "all";
  function buildDeck(shuffle) {
    var known = (window.HSV3 && HSV3.known()) || {};
    deck = CARDS.filter(function (c) { return fcFilter === "all" || c[0] === fcFilter || (fcFilter === "review" && !known[c[1]]); });
    if (!deck.length) deck = CARDS.slice();
    if (shuffle) for (var i = deck.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
    idx = 0; showCard();
  }
  function showCard() {
    var c = deck[idx]; if (!c) return;
    $("#fc").classList.remove("flip");
    setTimeout(function () {
      $("#fcTag").textContent = c[0] === "mid" ? "MID · ميد" : "FINAL · فاينل";
      $("#fcFe").textContent = c[1]; $("#fcFa").textContent = c[2];
      $("#fcBe").textContent = c[3]; $("#fcBa").textContent = c[4];
    }, 120);
    window.HS_card = c; document.dispatchEvent(new CustomEvent("hs:render", { detail: "card" }));
    $("#fcCount").textContent = (idx + 1) + " / " + deck.length;
    $("#fcProg").style.width = ((idx + 1) / deck.length * 100) + "%";
  }
  function move(d) { idx = (idx + d + deck.length) % deck.length; showCard(); }
  $("#fc").addEventListener("click", function () { this.classList.toggle("flip"); });
  $("#fcNext").addEventListener("click", function () { move(1); });
  window.HS_rebuildDeck = function () { buildDeck(false); };
  $("#fcPrev").addEventListener("click", function () { move(-1); });
  $("#fcShuf").addEventListener("click", function () { buildDeck(true); });
  $("#fcFilter").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    fcFilter = b.dataset.f;
    $$("#fcFilter button").forEach(function (x) { x.classList.toggle("on", x === b); });
    buildDeck(false);
  });
  document.addEventListener("keydown", function (e) {
    if (!$("#cards").classList.contains("on")) return;
    if (e.key === "ArrowLeft") move(1);           // RTL: left = next
    else if (e.key === "ArrowRight") move(-1);
    else if (e.key === " ") { e.preventDefault(); $("#fc").classList.toggle("flip"); }
  });

  /* ---------------- questions (shared) ---------------- */
  var answered = 0, correct = 0;
  function updateScore() { $("#score").textContent = "✔ " + correct + " / " + answered + " · الإجابات الصحيحة"; }

  function mcqHTML(q, num, opts) {
    opts = opts || {};
    var reveal = opts.reveal;
    var h = '<div class="q" data-type="mcq" data-k="' + encodeURIComponent(q.q[0]) + '" data-a="' + q.a + '"><div class="qh"><span class="qn">' + num + '</span><div class="qt">' + pair(q.q[0], q.q[1]) + (q.p ? badge(q.p) : "") + '</div></div><div class="opts">';
    h += q.o.map(function (o, i) {
      var cls = reveal ? (i === q.a ? " ok" : " dim") : "";
      return '<button class="opt' + cls + '" data-i="' + i + '"' + (reveal ? " disabled" : "") + '><span class="l k' + i + '">' + L[i] + '</span><span class="tx">' + pair(o[0], o[1]) + '</span></button>';
    }).join("");
    h += '</div><div class="exp' + (reveal ? " on" : "") + '"><b class="lbl">✅ ' + L[q.a] + ' — ' + q.o[q.a][0] + ' · ' + q.o[q.a][1] + '</b>' + pair(q.e[0], q.e[1]) + '</div></div>';
    return h;
  }
  function tfHTML(q, num, opts) {
    opts = opts || {};
    var reveal = opts.reveal;
    var ansTxt = q.a ? "True · صح" : "False · خطأ";
    var h = '<div class="q" data-type="tf" data-k="' + encodeURIComponent(q.q[0]) + '" data-a="' + q.a + '"><div class="qh"><span class="qn">' + num + '</span><div class="qt">' + pair(q.q[0], q.q[1]) + (q.p ? badge(q.p) : "") + '</div></div>';
    h += '<div class="tf"><button data-v="true"' + (reveal ? ' disabled class="' + (q.a ? "ok" : "") + '"' : "") + '>✔ True · صح</button><button data-v="false"' + (reveal ? ' disabled class="' + (!q.a ? "ok" : "") + '"' : "") + '>✘ False · خطأ</button></div>';
    h += '<div class="exp' + (reveal ? " on" : "") + '"><b class="lbl">✅ ' + ansTxt + '</b>' + pair(q.e[0], q.e[1]);
    if (q.kahootSaid !== undefined && q.kahootSaid !== q.a) {
      h += '<div class="warn">⚠️ ' + pair("Note: on the Kahoot screen “" + (q.kahootSaid ? "True" : "False") + "” was marked as correct, but according to the slides the answer is “" + (q.a ? "True" : "False") + "”. Follow the slides in the exam.", "ملاحظة: في شاشة الكاهوت ظهرت «" + (q.kahootSaid ? "صح" : "خطأ") + "» كإجابة صحيحة، لكن حسب السلايدات الإجابة «" + (q.a ? "صح" : "خطأ") + "». اعتمدي على السلايدات في الاختبار.") + '</div>';
    }
    return h + '</div></div>';
  }
  function essayHTML(q, num, reveal) {
    if (reveal) return '<div class="q"><div class="qh"><span class="qn">' + num + '</span><div class="qt">' + pair(q.q[0], q.q[1]) + (q.p ? badge(q.p) : "") + '</div></div>' +
      '<div class="exp on"><b class="lbl">📝 Model answer · الإجابة النموذجية</b>' + pair(q.ans[0], q.ans[1]) + '</div></div>';
    return '<div class="q"><div class="qh"><span class="qn">' + num + '</span><div class="qt">' + pair(q.q[0], q.q[1]) + (q.p ? badge(q.p) : "") + '</div></div>' +
      '<button class="btn g ans-btn" data-show>👁 إظهار الإجابة النموذجية · Show model answer</button>' +
      '<div class="exp"><b class="lbl">📝 Model answer · الإجابة النموذجية</b>' + pair(q.ans[0], q.ans[1]) + '</div></div>';
  }
  function bindQuestions(root, counted) {
    root.addEventListener("click", function (e) {
      var show = e.target.closest("[data-show]");
      if (show) { var ex = show.nextElementSibling; ex.classList.toggle("on"); return; }
      var opt = e.target.closest(".opt"), tfb = e.target.closest(".tf button");
      if (!opt && !tfb) return;
      var q = e.target.closest(".q");
      if (q.dataset.done) return;
      q.dataset.done = "1";
      var ok;
      if (opt) {
        var a = +q.dataset.a, i = +opt.dataset.i; ok = a === i;
        $$(".opt", q).forEach(function (b) {
          var bi = +b.dataset.i; b.disabled = true;
          if (bi === a) b.classList.add("ok"); else if (bi === i) b.classList.add("bad"); else b.classList.add("dim");
        });
      } else {
        var av = q.dataset.a === "true", v = tfb.dataset.v === "true"; ok = av === v;
        $$(".tf button", q).forEach(function (b) {
          var bv = b.dataset.v === "true"; b.disabled = true;
          if (bv === av) b.classList.add("ok"); else if (bv === v) b.classList.add("bad");
        });
      }
      $(".exp", q).classList.add("on");
      if (counted) { answered++; if (ok) correct++; updateScore(); }
      document.dispatchEvent(new CustomEvent("hs:answer", { detail: { k: decodeURIComponent(q.dataset.k || ""), ok: ok } }));
    });
  }

  /* ---------------- test bank ---------------- */
  var bankFilter = "all";
  function renderBank() {
    answered = 0; correct = 0; updateScore();
    $("#bankList").innerHTML = bankFilter === "mistakes" && window.HSV3 ? HSV3.mistakesHTML(mcqHTML, tfHTML) : bankHTML(bankFilter, false);
  }
  function bankHTML(bankFilter, reveal) {
    var o = { reveal: reveal };
    var f = function (x) { return bankFilter === "all" || x.p === bankFilter; };
    var h = "";
    if (bankFilter !== "final") {
      h += '<div class="group-h o">' + pair("🧪 Mock Midterm — same format as the exam (6 MCQ + 3 T/F + 3 Essay)", "🧪 نموذج ميد تجريبي — نفس شكل الاختبار (6 اختياري + 3 صح وخطأ + 3 مقالي)") + '</div>';
      h += '<h4 style="margin:6px 0">' + pair("Part 1 — Multiple Choice", "الجزء 1 — اختياري") + '</h4>';
      h += MOCK.mcq.map(function (q, i) { return mcqHTML(q, i + 1, o); }).join("");
      h += '<h4 style="margin:6px 0">' + pair("Part 2 — True / False", "الجزء 2 — صح وخطأ") + '</h4>';
      h += MOCK.tf.map(function (q, i) { return tfHTML(q, i + 1, o); }).join("");
      h += '<h4 style="margin:6px 0">' + pair("Part 3 — Essay", "الجزء 3 — مقالي") + '</h4>';
      h += MOCK.essay.map(function (q, i) { return essayHTML(q, i + 1, reveal); }).join("");
    }
    if (bankFilter !== "mid" && window.FINAL_REVIEW) {
      var FR = FINAL_REVIEW;
      h += '<div class="fr-head"><div class="fr-t">⭐ أسئلة المراجعة للفاينل · Final Review Questions</div>' + pair("From the teacher's review file — all from the updated 73-slide final deck: " + (FR.kr.length + 1) + " Knowledge Review · " + FR.mcq.length + " MCQ · " + FR.tf.length + " True/False · " + FR.essay.length + " Essay.", "من ملف المراجعة — كلها من سلايد الفاينل المحدّث (73 سلايد): " + (FR.kr.length + 1) + " مراجعة معرفة · " + FR.mcq.length + " اختياري · " + FR.tf.length + " صح وخطأ · " + FR.essay.length + " مقالي.") + '</div>';
      h += '<div class="group-h o">' + pair("⭐ Knowledge Review — Important (slides 63–69)", "⭐ مراجعة المعرفة — مهمة (سلايد 63–69)") + '</div>';
      h += FR.kr.map(function (q, i) { return essayHTML(q, i + 1, reveal).replace('<div class="qt">', '<div class="qt"><span class="slide-tag">⭐ Slide ' + q.s + '</span>'); }).join("");
      h += mcqHTML(FR.krMcq, FR.kr.length + 1, o).replace('<div class="qt">', '<div class="qt"><span class="slide-tag">⭐ Slide 69</span>');
      h += '<div class="group-h o">' + pair("Final Review — Part 1: Multiple Choice (" + FR.mcq.length + ")", "مراجعة الفاينل — الجزء 1: اختياري (" + FR.mcq.length + ")") + '</div>' + FR.mcq.map(function (q, i) { return mcqHTML(q, i + 1, o); }).join("");
      h += '<div class="group-h o">' + pair("Final Review — Part 2: True / False (" + FR.tf.length + ")", "مراجعة الفاينل — الجزء 2: صح وخطأ (" + FR.tf.length + ")") + '</div>' + FR.tf.map(function (q, i) { return tfHTML(q, i + 1, o); }).join("");
      h += '<div class="group-h o">' + pair("Final Review — Part 3: Essay (" + FR.essay.length + ")", "مراجعة الفاينل — الجزء 3: مقالي (" + FR.essay.length + ")") + '</div>' + FR.essay.map(function (q, i) { return essayHTML(q, i + 1, reveal); }).join("");
      h += '<div class="fr-head" style="background:linear-gradient(135deg,var(--teal-d),var(--teal))"><div class="fr-t">📚 بنك الأسئلة الإضافي · Extra Test Bank</div></div>';
    }
    var m = BANK_MCQ.filter(f), t = BANK_TF.filter(f), es = BANK_ESSAY.filter(f);
    h += '<div class="group-h">' + pair("Multiple Choice (" + m.length + ")", "أسئلة اختيارية (" + m.length + ")") + '</div>' + m.map(function (q, i) { return mcqHTML(q, i + 1, o); }).join("");
    h += '<div class="group-h">' + pair("True / False (" + t.length + ")", "صح وخطأ (" + t.length + ")") + '</div>' + t.map(function (q, i) { return tfHTML(q, i + 1, o); }).join("");
    h += '<div class="group-h">' + pair("Essay with short model answers (" + es.length + ")", "مقالي مع إجابات نموذجية مختصرة (" + es.length + ")") + '</div>' +
      '<div class="tip t" style="margin-bottom:12px">' + pair("Model answers are short — write them in your own words.", "الإجابات النموذجية مختصرة — تقدرين تكتبينها بأسلوبك.") + '</div>' +
      es.map(function (q, i) { return essayHTML(q, i + 1, reveal); }).join("");
    return h;
  }
  bindQuestions($("#bankList"), true);
  $("#bankFilter").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (!b.dataset.x) { bankFilter = b.dataset.f; $$("#bankFilter [data-f]").forEach(function (x) { x.classList.toggle("on", x === b); }); }
    renderBank();
  });

  /* ---------------- kahoot ---------------- */
  var kahootPart = "all";
  function renderKahoot() { $("#kList").innerHTML = kahootHTML(!$("#hideAns").checked, kahootPart); }
  function kahootHTML(reveal, part) {
    var o = { reveal: reveal };
    var pf = function (q) { return !part || part === "all" || q.p === part; };
    var k1 = KAHOOT_MCQ.filter(function (q) { return q.k === 1 && pf(q); }), k2 = KAHOOT_MCQ.filter(function (q) { return q.k === 2 && pf(q); });
    var ktf = KAHOOT_TF.filter(pf);
    var h = !k1.length ? "" : '<div class="group-h o">' + pair("Kahoot 1 — Hazard recognition, inspection & HIRA (" + k1.length + ")", "كاهوت 1 (" + k1.length + " سؤال) — التعرف على المخاطر والتفتيش وتقييمها") + '</div>';
    h += k1.map(function (q) { return mcqHTML(q, q.n, o); }).join("");
    if (k2.length) h += '<div class="group-h">' + pair("Kahoot 2 — HAZID & identification techniques (" + k2.length + ")", "كاهوت 2 (" + k2.length + " سؤال) — أساليب تحديد المخاطر") + '</div>';
    h += k2.map(function (q) { return mcqHTML(q, q.n, o); }).join("");
    if (ktf.length) h += '<div class="group-h">' + pair("Kahoot — True / False (" + ktf.length + ")", "كاهوت — صح وخطأ (" + ktf.length + " سؤال)") + '</div>';
    h += ktf.map(function (q) { return tfHTML(q, q.n, o); }).join("");
    return h;
  }
  bindQuestions($("#kList"), false);
  $("#hideAns").addEventListener("change", renderKahoot);

  /* ---------------- mind maps ---------------- */
  var COLORS = ["#0f4c55", "#1a9a96", "#f07a3a", "#6aa6c6", "#d64545", "#7b4fb8", "#26890c"];
  var mapFilter = "all";
  function renderMaps() {
    setTimeout(function () { document.dispatchEvent(new CustomEvent("hs:render", { detail: "maps" })); }, 0);
    var list = MAPS.map(function (m, i) { m.i = i; return m; }).filter(function (m) { return mapFilter === "all" || m.p === mapFilter; });
    $("#mapJump").innerHTML = list.map(function (m) {
      return '<a class="chip' + (m.p === "final" ? " o" : "") + '" href="#maps" data-jump="mm' + m.i + '" style="text-decoration:none">' + (m.c[0] === m.c[1] ? m.c[0] : m.c[1] + ' · ' + m.c[0]) + '</a>';
    }).join("");
    $("#mapList").innerHTML = mapsHTML(list);
  }
  function mapsHTML(list) {
    return list.map(function (m, n) {
      return '<div class="mm ' + m.p + '" id="mm' + m.i + '"><div class="mm-head"><span class="qn" style="background:var(--teal-d);color:#fff;border-radius:10px;padding:2px 9px;font-weight:800">' + (n + 1) + '</span>' + badge(m.p) + '</div>' +
        '<div class="mm-center">' + pair(m.c[0], m.c[1]) + '</div><div class="mm-trunk"></div><div class="mm-branches">' +
        m.b.map(function (b, j) {
          return '<div class="mm-b" style="--c:' + COLORS[j % COLORS.length] + '"><div class="bt">' + pair(b.t[0], b.t[1]) + '</div><ul>' +
            b.k.map(function (k) { return '<li>' + pair(k[0], k[1]) + '</li>'; }).join("") + '</ul></div>';
        }).join("") + '</div></div>';
    }).join("");
  }
  $("#mapFilter").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    mapFilter = b.dataset.f;
    $$("#mapFilter button").forEach(function (x) { x.classList.toggle("on", x === b); });
    renderMaps();
  });
  $("#mapJump").addEventListener("click", function (e) {
    var a = e.target.closest("[data-jump]"); if (!a) return;
    e.preventDefault(); document.getElementById(a.dataset.jump).scrollIntoView({ behavior: "smooth" });
  });

  /* ---------------- print / PDF mode (?print=key) ---------------- */
  function cardsHTML() {
    return ["mid", "final"].map(function (part) {
      return '<div class="group-h' + (part === "mid" ? " o" : "") + '">' + (part === "mid" ? pair("Midterm flashcards", "بطاقات الميد") : pair("Final flashcards", "بطاقات الفاينل")) + '</div><div class="pcards">' +
        CARDS.filter(function (c) { return c[0] === part; }).map(function (c, i) {
          return '<div class="pcard"><div class="pf"><span class="pn">' + (i + 1) + '</span>' + pair(c[1], c[2]) + '</div><div class="pb">' + pair(c[3], c[4]) + '</div></div>';
        }).join("") + '</div>';
    }).join("");
  }

  /* ---------------- enumerations & definitions ---------------- */
  var enumFilter = "all", defFilter = "all";
  function enumsHTML(filter, hide) {
    var n = 0;
    return ["mid", "final"].filter(function (p) { return filter === "all" || filter === p; }).map(function (p) {
      var list = ENUMS.filter(function (e) { return e.p === p; });
      return '<div class="group-h' + (p === "final" ? " o" : "") + '">' + pair(p === "mid" ? "Midterm enumerations" : "Final enumerations", p === "mid" ? "تعدادات الميد" : "تعدادات الفاينل") + '</div><div class="enums">' +
        list.map(function (e) {
          n++;
          return '<div class="enum ' + e.p + (hide ? " hid" : "") + '"><div class="enum-h"><span class="enum-n">' + e.i.length + '</span><div class="enum-t">' + pair(e.t[0], e.t[1]) +
            '<div class="enum-tags">' + badge(e.p) + (e.ord ? '<span class="ordtag">🔢 الترتيب مهم · Order matters</span>' : "") + '</div></div><span class="enum-k">#' + n + '</span></div>' +
            '<ol class="enum-l">' + e.i.map(function (x) { return '<li>' + pair(x[0], x[1]) + '</li>'; }).join("") + '</ol>' +
            (e.tip ? '<div class="enum-tip">💡 ' + pair(e.tip[0], e.tip[1]) + '</div>' : "") +
            '<div class="enum-rev">👆 اضغطي عشان تشوفين النقاط · Tap to reveal</div></div>';
        }).join("") + '</div>';
    }).join("");
  }
  function renderEnums() { $("#enumList").innerHTML = enumsHTML(enumFilter, $("#enumHide").checked); }
  function defsHTML(filter, hide, q) {
    q = (q || "").trim().toLowerCase();
    var out = ["mid", "final"].filter(function (p) { return filter === "all" || filter === p; }).map(function (p) {
      var list = DEFS.filter(function (d) {
        return d.p === p && (!q || (d.t[0] + " " + d.t[1] + " " + d.d[0] + " " + d.d[1]).toLowerCase().indexOf(q) >= 0);
      });
      if (!list.length) return "";
      return '<div class="group-h' + (p === "final" ? " o" : "") + '">' + pair(p === "mid" ? "Midterm definitions" : "Final definitions", p === "mid" ? "تعاريف الميد" : "تعاريف الفاينل") + '<span class="gh-n">' + list.length + ' تعريف · terms</span></div><div class="defs">' +
        list.map(function (d) {
          return '<div class="defc ' + d.p + (hide ? " hid" : "") + '" id="def-' + DEFS.indexOf(d) + '"><div class="def-t">' + pair(d.t[0], d.t[1]) + '</div>' +
            '<div class="def-d">' + pair(d.d[0], d.d[1]) + (d.ex ? '<div class="def-ex"><b>Example · مثال:</b> ' + pair(d.ex[0], d.ex[1]) + '</div>' : "") + '</div>' +
            '<div class="enum-rev">👆 اضغطي عشان تشوفين التعريف · Tap to reveal</div></div>';
        }).join("") + '</div>';
    }).join("");
    return out || '<div class="empty" style="text-align:center;padding:20px;color:var(--muted)">' + pair("No matching term", "ما فيه مصطلح مطابق") + '</div>';
  }
  function renderDefs() {
    var q = $("#defQ").value;
    $("#defList").innerHTML = defsHTML(defFilter, $("#defHide").checked, q);
    $("#defJump").innerHTML = q ? "" : DEFS.filter(function (d) { return defFilter === "all" || d.p === defFilter; }).map(function (d) {
      return '<a class="chip' + (d.p === "final" ? " o" : "") + '" href="#defs" data-djump="def-' + DEFS.indexOf(d) + '" style="text-decoration:none">' + d.t[0] + '</a>';
    }).join("");
  }
  function filterBtns(box, cb) {
    $(box).addEventListener("click", function (e) {
      var b = e.target.closest("button[data-f]"); if (!b) return;
      $$(box + " button[data-f]").forEach(function (x) { x.classList.toggle("on", x === b); });
      cb(b.dataset.f);
    });
  }
  filterBtns("#enumFilter", function (f) { enumFilter = f; renderEnums(); });
  filterBtns("#defFilter", function (f) { defFilter = f; renderDefs(); });
  $("#enumHide").addEventListener("change", renderEnums);
  $("#defHide").addEventListener("change", renderDefs);
  $("#defQ").addEventListener("input", renderDefs);
  ["#enumList", "#defList"].forEach(function (id) {
    $(id).addEventListener("click", function (e) { var c = e.target.closest(".hid"); if (c) c.classList.add("shown"); });
  });
  $("#defJump").addEventListener("click", function (e) {
    var a = e.target.closest("[data-djump]"); if (!a) return; e.preventDefault();
    var el = document.getElementById(a.dataset.djump);
    if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("flash"); setTimeout(function () { el.classList.remove("flash"); }, 1400); }
  });
  var DOCS = {
    "summary-mid":   { t: ["Summary — Midterm part", "الملخص — جزئية الميد ترم"], h: function () { return summaryHTML("mid", true); } },
    "summary-final": { t: ["Summary — Final part", "الملخص — جزئية الفاينل"], h: function () { return summaryHTML("final", true); } },
    "enums":         { t: ["Enumerations (lists to memorise)", "التعدادات"], h: function () { return enumsHTML("all", false); } },
    "defs":          { t: ["Definitions", "التعاريف"], h: function () { return defsHTML("all", false, ""); } },
    "maps":          { t: ["Mind Maps", "الخرائط الذهنية"], h: function () { return mapsHTML(MAPS.map(function (m, i) { m.i = i; return m; })); } },
    "cards":         { t: ["Flashcards", "البطاقات"], h: cardsHTML },
    "bank":          { t: ["Test Bank (with answers)", "بنك الأسئلة (مع الإجابات)"], h: function () { return bankHTML("all", true); } },
    "kahoot":        { t: ["Kahoot Questions (with answers)", "أسئلة الكاهوت (مع الإجابات)"], h: function () { return '<div class="credit"><div>تجميع <b>سارة الشمراني</b></div><div dir="ltr">Compiled by <b>Sara Alshamrani</b></div></div>' + kahootHTML(true); } }
  };
  var ORDER = ["summary-mid", "summary-final", "enums", "defs", "maps", "cards", "bank", "kahoot"];
  function docHead(t) {
    return '<div class="phead"><div class="pt">' + pair(t[0], t[1]) + '</div><div class="pmeta">Health &amp; Safety 2 — TCC-201 · مادة الصحة والسلامة 2 · Website by Afnan Aljohani</div></div>';
  }
  function renderPrint(key) {
    document.body.classList.add("printing");
    var keys = key === "all" ? ORDER : [key], h = "";
    if (key === "all") {
      h += '<div class="pcover"><div class="pill">برنامج الذكاء الاصطناعي وعلم البيانات · AI Diploma Program</div><h1>مادة الصحة والسلامة 2</h1><div class="en" style="text-align:center;font-size:1.3rem">Health &amp; Safety 2 — TCC-201</div>' +
        '<div style="margin-top:18px">' + pair("Complete study pack: Summary · Enumerations · Definitions · Mind Maps · Flashcards · Test Bank · Kahoot", "ملف المذاكرة الكامل: الملخص · التعدادات · التعاريف · الخرائط الذهنية · البطاقات · بنك الأسئلة · الكاهوت") + '</div>' +
        '<div style="margin-top:22px;font-weight:800">إعداد الموقع / Website by Afnan Aljohani</div>' +
        '<div style="margin-top:8px">Midterm: Tue 8 Dec 2026 · 1:00 PM — Final: Tue 15 Dec 2026 · 1:00 PM</div></div>';
    }
    keys.forEach(function (k, i) {
      var d = DOCS[k];
      h += '<div class="pdoc' + (i > 0 || key === "all" ? " pbreak" : "") + ' pdoc-' + k + '">' + docHead(d.t) + d.h() + '</div>';
    });
    $("#printRoot").innerHTML = h;
  }

  window.HS = { pair: pair, badge: badge, renderBank: renderBank, renderSummary: renderSummary, renderKahoot: renderKahoot, setKahootPart: function (p) { kahootPart = p; renderKahoot(); } };
  /* ---------------- init ---------------- */
  var printKey = new URLSearchParams(location.search).get("print");
  if (printKey && (DOCS[printKey] || printKey === "all")) { renderPrint(printKey); return; }
  renderDates(); renderSummary(); renderEnums(); renderDefs(); renderMaps(); buildDeck(false); renderBank(); renderKahoot(); route();
})();
