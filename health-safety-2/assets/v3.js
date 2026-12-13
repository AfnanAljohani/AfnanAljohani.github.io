/* Version 3 — new interactions: language & theme controls, progress tracking, Kahoot-style game,
   timed mock midterm, "my mistakes", collapsible mind maps, flashcard know/review + swipe, search. */
(function () {
  "use strict";
  if (document.body.classList.contains("printing")) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pair = HS.pair, L = ["A", "B", "C", "D"], SHAPES = ["▲", "◆", "●", "■"];

  /* ---------- saved state ---------- */
  var KEY = "hs2v3";
  var st = {};
  try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  ["done", "known", "mistakes", "best"].forEach(function (k) { st[k] = st[k] || {}; });
  st.lang = st.lang || "both"; st.size = st.size || 16;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} refreshStats(); }
  function count(o) { return Object.keys(o).length; }

  window.HSV3 = {
    known: function () { return st.known; },
    mistakesHTML: mistakesHTML
  };

  /* ---------- settings bar: language, dark mode, text size ---------- */
  var bar = document.createElement("div");
  bar.className = "v3bar";
  bar.innerHTML =
    '<span class="v3tag">V3</span>' +
    '<div class="seg" id="langSeg"><button data-l="both">EN + ع</button><button data-l="en">EN</button><button data-l="ar">ع</button></div>' +
    '<button class="ico" id="darkBtn" title="Dark mode">🌙</button>' +
    '<button class="ico" id="fsDown" title="Smaller text">A−</button><button class="ico" id="fsUp" title="Bigger text">A+</button>';
  $("header").appendChild(bar);
  var oldv = document.createElement("div");
  oldv.className = "by";
  oldv.innerHTML = '<a href="v2/" style="color:#ffd2b8;font-size:.8rem">النسخة السابقة V2 · Previous version</a>';
  $("header").appendChild(oldv);

  function applySettings() {
    document.body.classList.toggle("lang-en", st.lang === "en");
    document.body.classList.toggle("lang-ar", st.lang === "ar");
    document.body.classList.toggle("dark", !!st.dark);
    document.documentElement.style.fontSize = st.size + "px"; document.body.style.fontSize = st.size + "px";
    $$("#langSeg button").forEach(function (b) { b.classList.toggle("on", b.dataset.l === st.lang); });
    $("#darkBtn").textContent = st.dark ? "☀️" : "🌙";
  }
  $("#langSeg").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; st.lang = b.dataset.l; save(); applySettings(); });
  $("#darkBtn").addEventListener("click", function () { st.dark = !st.dark; save(); applySettings(); });
  $("#fsUp").addEventListener("click", function () { st.size = Math.min(22, st.size + 1); save(); applySettings(); });
  $("#fsDown").addEventListener("click", function () { st.size = Math.max(13, st.size - 1); save(); applySettings(); });

  /* ---------- home: progress dashboard ---------- */
  var dash = document.createElement("div");
  dash.innerHTML = '<h2 class="title">تقدّمك <small>Your progress</small></h2><div class="stats" id="stats"></div>';
  $("#home").insertBefore(dash, $("#home").firstChild);
  function refreshStats() {
    var el = $("#stats"); if (!el) return;
    var nQ = MOCK.mcq.length + MOCK.tf.length + BANK_MCQ.length + BANK_TF.length + KAHOOT_MCQ.length + KAHOOT_TF.length;
    var items = [
      ["📝", count(st.done) + " / " + SUMMARY.length, "أقسام الملخص المقروءة", "Summary sections done", count(st.done) / SUMMARY.length, "#summary"],
      ["🃏", count(st.known) + " / " + CARDS.length, "بطاقات تعرفينها", "Flashcards known", count(st.known) / CARDS.length, "#cards"],
      ["🏆", (st.best.quick || 0) + "%", "أفضل نتيجة اختبار سريع", "Best quick-quiz score", (st.best.quick || 0) / 100, "#bank"],
      ["❌", count(st.mistakes), "أسئلة غلطتي فيها", "Questions to review", nQ ? 1 - count(st.mistakes) / nQ : 1, "#bank"]
    ];
    el.innerHTML = items.map(function (x) {
      return '<a class="stat" href="' + x[5] + '"><span class="si">' + x[0] + '</span><b>' + x[1] + '</b><span class="pair"><span class="ar" style="display:block">' + x[2] + '</span><span class="en" style="display:block">' + x[3] + '</span></span><span class="sbar"><i style="width:' + Math.round(Math.max(0, Math.min(1, x[4])) * 100) + '%"></i></span></a>';
    }).join("");
    var mb = $("#mistakesBtn"); if (mb) mb.textContent = "❌ أخطائي · My mistakes (" + count(st.mistakes) + ")";
  }

  /* ---------- summary: mark sections as done ---------- */
  var sp = document.createElement("div");
  sp.className = "sprog";
  sp.innerHTML = '<div class="sprog-t" id="sprogT"></div><div class="sbar"><i id="sprogB"></i></div>';
  $("#sumList").parentNode.insertBefore(sp, $("#sumList"));
  function decorateSummary() {
    $$("#sumList details.sec").forEach(function (d) {
      var on = !!st.done[d.dataset.id];
      d.classList.toggle("is-done", on);
      var b = $(".done-btn", d); if (b) b.classList.toggle("on", on);
    });
    var n = count(st.done);
    $("#sprogT").innerHTML = "✓ قرأتي " + n + " من " + SUMMARY.length + " · <span dir='ltr'>Done " + n + " / " + SUMMARY.length + "</span> — اضغطي ✓ بعد ما تخلصين أي قسم";
    $("#sprogB").style.width = (n / SUMMARY.length * 100) + "%";
  }
  $("#sumList").addEventListener("click", function (e) {
    var b = e.target.closest(".done-btn"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var id = b.dataset.done;
    if (st.done[id]) delete st.done[id]; else { st.done[id] = 1; pop(b, "✓"); }
    save(); decorateSummary();
  });

  /* ---------- mind maps: tap to open branches ---------- */
  function decorateMaps() {
    $$("#mapList .mm").forEach(function (m) {
      if (m.dataset.v3) return; m.dataset.v3 = "1";
      $$(".mm-b", m).forEach(function (b) { b.classList.add("closed"); });
      var btn = document.createElement("button");
      btn.className = "mm-all"; btn.type = "button";
      btn.textContent = "فتح كل الفروع · Open all";
      $(".mm-head", m).appendChild(btn);
    });
    if (!$("#mapHint")) {
      var h = document.createElement("div");
      h.id = "mapHint"; h.className = "tip t"; h.style.marginBottom = "12px";
      h.innerHTML = pair("Tap a branch to open it — try to remember the points first, then check! Tap the center to open/close everything.", "اضغطي على أي فرع عشان ينفتح — حاولي تتذكرين النقاط قبل، بعدين تأكدي! واضغطي على النص عشان تفتحين/تسكرين الكل.");
      $("#mapList").parentNode.insertBefore(h, $("#mapList"));
    }
  }
  $("#mapList").addEventListener("click", function (e) {
    var m = e.target.closest(".mm"); if (!m) return;
    var all = e.target.closest(".mm-all, .mm-center");
    if (all) {
      var anyClosed = $$(".mm-b.closed", m).length > 0;
      $$(".mm-b", m).forEach(function (b) { b.classList.toggle("closed", !anyClosed); });
      var btn = $(".mm-all", m); btn.textContent = anyClosed ? "إغلاق الفروع · Close all" : "فتح كل الفروع · Open all";
      return;
    }
    var br = e.target.closest(".mm-b");
    if (br) br.classList.toggle("closed");
  });

  /* ---------- flashcards: know / review + swipe ---------- */
  var fcBox = document.createElement("div");
  fcBox.className = "fc-know";
  fcBox.innerHTML = '<button class="btn kn-no" id="knNo">↻ راجعيها · Review again</button><button class="btn kn-yes" id="knYes">✓ أعرفها · I know it</button>' +
    '<div class="kn-stat" id="knStat"></div>';
  $(".fc-ctrl").parentNode.insertBefore(fcBox, $(".fc-ctrl"));
  var revBtn = document.createElement("button");
  revBtn.dataset.f = "review"; revBtn.textContent = "↻ اللي ما أعرفها · To review";
  $("#fcFilter").appendChild(revBtn);
  function decorateCard() {
    var c = window.HS_card; if (!c) return;
    var k = !!st.known[c[1]];
    $("#fc").classList.toggle("known", k);
    $("#knStat").textContent = "✓ " + count(st.known) + " / " + CARDS.length + " · تعرفينها" + (k ? "  —  هذي البطاقة: تعرفينها ✓" : "");
  }
  $("#knYes").addEventListener("click", function () { var c = window.HS_card; if (!c) return; st.known[c[1]] = 1; save(); pop(this, "✓"); decorateCard(); setTimeout(function () { $("#fcNext").click(); }, 250); });
  $("#knNo").addEventListener("click", function () { var c = window.HS_card; if (!c) return; delete st.known[c[1]]; save(); decorateCard(); $("#fcNext").click(); });
  var tx = null, swiped = false;
  $("#fc").addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; swiped = false; }, { passive: true });
  $("#fc").addEventListener("touchend", function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) { swiped = true; (dx < 0 ? $("#fcNext") : $("#fcPrev")).click(); }
  });
  $("#fc").addEventListener("click", function (e) { if (swiped) { swiped = false; this.classList.toggle("flip"); } }, true);
  var hint = $("#cards p[style*='Keyboard']");
  if (hint) hint.textContent = "اسحبي البطاقة يمين/يسار للتنقل · Swipe the card to move · Keyboard: ← → and Space";

  /* ---------- mistakes ---------- */
  document.addEventListener("hs:answer", function (e) {
    var k = e.detail.k; if (!k) return;
    if (e.detail.ok) delete st.mistakes[k]; else st.mistakes[k] = 1;
    save();
  });
  function allQuestions() {
    var out = [];
    function add(list, type, src) { list.forEach(function (q) { out.push({ type: type, q: q, src: src }); }); }
    add(MOCK.mcq, "mcq", "mock"); add(MOCK.tf, "tf", "mock");
    add(BANK_MCQ, "mcq", "bank"); add(BANK_TF, "tf", "bank");
    add(KAHOOT_MCQ, "mcq", "kahoot"); add(KAHOOT_TF, "tf", "kahoot");
    if (window.FINAL_REVIEW) { add([FINAL_REVIEW.krMcq].concat(FINAL_REVIEW.mcq), "mcq", "review"); add(FINAL_REVIEW.tf, "tf", "review"); }
    return out;
  }
  function mistakesHTML(mcqHTML, tfHTML) {
    var list = allQuestions().filter(function (x) { return st.mistakes[x.q.q[0]]; });
    if (!list.length) return '<div class="empty">' + pair("🎉 No mistakes saved. Every question you get wrong (in the Test Bank, Kahoot or a game) will appear here so you can practise it again.", "🎉 ما فيه أخطاء محفوظة. أي سؤال تغلطين فيه (في بنك الأسئلة أو الكاهوت أو اللعبة) بيطلع هنا عشان تتدربين عليه مرة ثانية.") + '</div>';
    return '<div class="tip" style="margin-bottom:12px">' + pair("Answer a question correctly and it leaves this list automatically.", "إذا جاوبتي السؤال صح ينشال من القائمة تلقائيًا.") +
      '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn o" data-game="mistakes">🎮 تدرّبي عليها كلعبة · Practise as a game</button><button class="btn g" id="clearMist">🗑 مسح الكل · Clear all</button></div></div>' +
      list.map(function (x, i) { return x.type === "mcq" ? mcqHTML(x.q, i + 1) : tfHTML(x.q, i + 1); }).join("");
  }
  document.addEventListener("click", function (e) {
    if (e.target.id === "clearMist") { if (confirm("مسح كل الأخطاء؟ · Clear all mistakes?")) { st.mistakes = {}; save(); HS.renderBank(); } }
  });

  /* ---------- test bank & kahoot: game launchers ---------- */
  var mb = document.createElement("button");
  mb.dataset.f = "mistakes"; mb.id = "mistakesBtn";
  $("#bankFilter").insertBefore(mb, $("#bankFilter .sp"));
  var bankGames = document.createElement("div");
  bankGames.className = "launch";
  bankGames.innerHTML =
    '<button class="lcard k only-final" data-game="review"><span class="li">⭐</span><b>لعبة مراجعة الفاينل (20 سؤال)</b><small>Final review game · random 20</small></button>' +
    '<button class="lcard o only-final" data-game="review-all"><span class="li">🏁</span><b>كل أسئلة المراجعة (59)</b><small>All final review MCQ + T/F</small></button>' +
    '<button class="lcard o only-mid" data-game="mock"><span class="li">⏱</span><b>الميد التجريبي بوقت</b><small>Timed mock midterm · 6 MCQ + 3 T/F</small></button>' +
    '<button class="lcard" data-game="quick"><span class="li">⚡</span><b>اختبار سريع (10 أسئلة)</b><small>Quick quiz · random questions</small></button>' +
    '<button class="lcard d only-mid" data-game="quick-mid"><span class="li">📘</span><b>اختبار الميد (15 سؤال)</b><small>Midterm-only quiz</small></button>' +
    '<button class="lcard b only-final" data-game="quick-final"><span class="li">📗</span><b>اختبار الفاينل (15 سؤال)</b><small>Final-only quiz</small></button>';
  $("#bankFilter").parentNode.insertBefore(bankGames, $("#bankFilter"));
  var kGame = document.createElement("div");
  kGame.className = "launch";
  kGame.innerHTML = '<button class="lcard k" data-game="kahoot"><span class="li">🎮</span><b>العبي كاهوت!</b><small>Play Kahoot mode · timer, points & streaks</small></button>';
  $("#kList").parentNode.insertBefore(kGame, $("#kList").previousElementSibling);
  document.addEventListener("click", function (e) {
    var g = e.target.closest("[data-game]"); if (!g) return;
    startGame(g.dataset.game);
  });

  /* ---------- game engine (Kahoot style) ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var MODES = {
    kahoot:      { t: ["Kahoot mode", "وضع الكاهوت"], time: 20, pick: function () { return shuffle(allQuestions().filter(function (x) { return x.src === "kahoot" && x.q.p === st.part; })); } },
    review:      { t: ["Final review game", "لعبة مراجعة الفاينل"], time: 20, pick: function () { return shuffle(allQuestions().filter(function (x) { return x.src === "review"; })).slice(0, 20); } },
    "review-all": { t: ["Final review — all questions", "مراجعة الفاينل — كل الأسئلة"], time: 20, pick: function () { return allQuestions().filter(function (x) { return x.src === "review"; }); } },
    mock:        { t: ["Timed mock midterm", "الميد التجريبي بوقت"], time: 30, pick: function () { return allQuestions().filter(function (x) { return x.src === "mock"; }); } },
    quick:       { t: ["Quick quiz", "اختبار سريع"], time: 20, pick: function () { return shuffle(allQuestions()).slice(0, 10); } },
    "quick-mid": { t: ["Midterm quiz", "اختبار الميد"], time: 20, pick: function () { return shuffle(allQuestions().filter(function (x) { return x.q.p === "mid" || x.src === "mock"; })).slice(0, 15); } },
    "quick-final": { t: ["Final quiz", "اختبار الفاينل"], time: 20, pick: function () { return shuffle(allQuestions().filter(function (x) { return x.q.p === "final"; })).slice(0, 15); } },
    mistakes:    { t: ["My mistakes", "أخطائي"], time: 25, pick: function () { return shuffle(allQuestions().filter(function (x) { return st.mistakes[x.q.q[0]]; })); } }
  };
  var G = null, timerId = null;
  var ov = document.createElement("div");
  ov.className = "game"; ov.id = "game"; ov.hidden = true;
  document.body.appendChild(ov);

  function startGame(mode) {
    var m = MODES[mode]; var qs = m.pick();
    if (!qs.length) { alert("ما فيه أسئلة هنا · No questions here"); return; }
    G = { mode: mode, m: m, qs: qs, i: 0, score: 0, streak: 0, best: 0, correct: 0, wrong: [] };
    ov.hidden = false; document.body.style.overflow = "hidden";
    showQ();
  }
  function closeGame() { clearInterval(timerId); ov.hidden = true; document.body.style.overflow = ""; G = null; refreshStats(); }
  function showQ() {
    var x = G.qs[G.i], q = x.q, opts;
    if (x.type === "mcq") opts = q.o.map(function (o, i) { return '<button class="gopt k' + i + '" data-i="' + i + '"><span class="gs">' + SHAPES[i] + '</span>' + pair(o[0], o[1]) + '</button>'; }).join("");
    else opts = '<button class="gopt k1" data-v="true"><span class="gs">◆</span>' + pair("True", "صح") + '</button><button class="gopt k0" data-v="false"><span class="gs">▲</span>' + pair("False", "خطأ") + '</button>';
    ov.innerHTML =
      '<div class="g-top"><button class="g-x" data-close>✕</button><span class="g-n">' + (G.i + 1) + ' / ' + G.qs.length + '</span><span class="g-mode">' + G.m.t[1] + '</span><span class="g-sc">⭐ ' + G.score + '</span></div>' +
      '<div class="g-tim"><i id="gBar"></i><span id="gSec"></span></div>' +
      '<div class="g-q">' + pair(q.q[0], q.q[1]) + (G.streak >= 2 ? '<div class="g-streak">🔥 ' + G.streak + ' streak</div>' : "") + '</div>' +
      '<div class="g-opts ' + (x.type === "tf" ? "tf2" : "") + '">' + opts + '</div><div class="g-fb" id="gFb"></div>';
    G.t0 = Date.now(); G.locked = false;
    clearInterval(timerId);
    tickT(); timerId = setInterval(tickT, 100);
  }
  function tickT() {
    var left = Math.max(0, G.m.time - (Date.now() - G.t0) / 1000);
    var bar = $("#gBar"); if (!bar) return;
    bar.style.width = (left / G.m.time * 100) + "%";
    bar.classList.toggle("low", left < 5);
    $("#gSec").textContent = Math.ceil(left);
    if (left <= 0 && !G.locked) answer(null);
  }
  function answer(btn) {
    if (G.locked) return; G.locked = true; clearInterval(timerId);
    var x = G.qs[G.i], q = x.q, ok;
    var left = Math.max(0, G.m.time - (Date.now() - G.t0) / 1000);
    if (x.type === "mcq") {
      ok = btn && +btn.dataset.i === q.a;
      $$(".gopt", ov).forEach(function (b) { b.classList.add(+b.dataset.i === q.a ? "right" : "fade"); });
    } else {
      ok = btn && (btn.dataset.v === "true") === q.a;
      $$(".gopt", ov).forEach(function (b) { b.classList.add((b.dataset.v === "true") === q.a ? "right" : "fade"); });
    }
    if (btn && !ok) btn.classList.add("wrongpick");
    var pts = 0;
    if (ok) { G.streak++; G.correct++; pts = Math.round(500 + 500 * left / G.m.time) + Math.min(500, (G.streak - 1) * 100); G.score += pts; }
    else { G.streak = 0; G.wrong.push(x); }
    G.best = Math.max(G.best, G.streak);
    document.dispatchEvent(new CustomEvent("hs:answer", { detail: { k: q.q[0], ok: ok } }));
    var ans = x.type === "mcq" ? (L[q.a] + " — " + q.o[q.a][0] + " · " + q.o[q.a][1]) : (q.a ? "True · صح" : "False · خطأ");
    $("#gFb").innerHTML = '<div class="fbx ' + (ok ? "ok" : "no") + '"><div class="fbh">' + (ok ? "✅ صح! · Correct! <b>+" + pts + "</b>" : (btn ? "❌ خطأ · Wrong" : "⏰ انتهى الوقت · Time's up")) + '</div>' +
      '<div class="fba">الإجابة · Answer: <b>' + ans + '</b></div>' + pair(q.e[0], q.e[1]) +
      '<button class="btn o g-next">' + (G.i + 1 < G.qs.length ? "التالي · Next ←" : "النتيجة · Results 🏁") + '</button></div>';
    $(".g-sc", ov).textContent = "⭐ " + G.score;
    $("#gFb").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function results() {
    var n = G.qs.length, pct = Math.round(G.correct / n * 100);
    var key = G.mode.indexOf("quick") === 0 ? "quick" : G.mode;
    var prev = st.best[key] || 0, isBest = pct > prev;
    if (isBest) st.best[key] = pct;
    save();
    var msg = pct >= 90 ? ["Amazing! You're ready 🔥", "رهيبة! أنتِ جاهزة 🔥"] : pct >= 70 ? ["Great job! A little review and you've got it 💪", "ممتاز! شوية مراجعة وتضبط 💪"] : pct >= 50 ? ["Good start — review your mistakes 📚", "بداية حلوة — راجعي أخطائك 📚"] : ["Keep going — read the summary then try again 🌱", "كملي — اقرئي الملخص وجربي مرة ثانية 🌱"];
    var extra = G.mode === "mock" ? '<div class="tip t" style="margin-top:10px">' + pair("Mock mark: " + G.correct + " / " + n + " (MCQ + T/F). Don't forget the 3 essay questions — practise them in the Test Bank.", "درجة النموذج: " + G.correct + " / " + n + " (اختياري + صح وخطأ). لا تنسين الـ 3 أسئلة المقالية — تدربي عليها في بنك الأسئلة.") + '</div>' : "";
    ov.innerHTML = '<div class="g-top"><button class="g-x" data-close>✕</button><span class="g-mode">' + G.m.t[1] + ' · ' + G.m.t[0] + '</span></div>' +
      '<div class="g-res"><div class="g-big">' + pct + '%</div>' + (isBest ? '<div class="g-newbest">🏆 أفضل نتيجة جديدة! · New best!</div>' : "") +
      '<div class="g-line">✅ ' + G.correct + ' / ' + n + ' · ⭐ ' + G.score + ' · 🔥 ' + G.best + '</div>' + pair(msg[0], msg[1]) + extra +
      (G.wrong.length ? '<h4 style="margin:16px 0 8px">' + pair("Review these", "راجعي هذي") + '</h4>' + G.wrong.map(function (x) {
        var q = x.q, ans = x.type === "mcq" ? q.o[q.a][0] + " · " + q.o[q.a][1] : (q.a ? "True · صح" : "False · خطأ");
        return '<div class="g-wr">' + pair(q.q[0], q.q[1]) + '<div class="g-wa">✅ ' + ans + '</div></div>';
      }).join("") : "") +
      '<div class="g-btns"><button class="btn o" data-again>🔁 مرة ثانية · Play again</button><button class="btn g" data-close>إغلاق · Close</button></div></div>';
    if (pct >= 80) confetti();
  }
  ov.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) { closeGame(); return; }
    if (e.target.closest("[data-again]")) { startGame(G.mode); return; }
    if (e.target.closest(".g-next")) { G.i++; if (G.i < G.qs.length) showQ(); else results(); return; }
    var b = e.target.closest(".gopt"); if (b && G && !G.locked) answer(b);
  });
  document.addEventListener("keydown", function (e) { if (!ov.hidden && e.key === "Escape") closeGame(); });

  /* ---------- search ---------- */
  var IDX = null;
  function strip(s) { return String(s).replace(/<[^>]+>/g, ""); }
  function buildIndex() {
    IDX = [];
    function add(tab, tabAr, en, ar) { IDX.push({ tab: tab, tabAr: tabAr, en: strip(en), ar: strip(ar) }); }
    SUMMARY.forEach(function (s) {
      function blk(b, ttl) {
        (b.points || []).concat(b.steps || []).forEach(function (p) { add("summary", "الملخص · " + ttl, p[0], p[1]); });
        (b.defs || []).forEach(function (d) { add("summary", "الملخص · " + ttl, d[0] + ": " + d[2], d[1] + ": " + d[3]); });
        if (b.table) b.table.rows.forEach(function (r) { add("summary", "الملخص · " + ttl, r.map(function (c) { return c[0]; }).join(" — "), r.map(function (c) { return c[1]; }).join(" — ")); });
        if (b.note) add("summary", "الملخص · " + ttl, b.note[0], b.note[1]);
      }
      blk(s, s.ar); (s.sub || []).forEach(function (b) { blk(b, s.ar); });
    });
    ENUMS.forEach(function (e) { add("enums", "التعدادات · " + e.t[1], e.t[0] + " (" + e.i.length + "): " + e.i.map(function (x) { return x[0]; }).join(" · "), e.t[1] + " (" + e.i.length + "): " + e.i.map(function (x) { return x[1]; }).join(" · ")); });
    DEFS.forEach(function (d) { add("defs", "التعاريف", d.t[0] + ": " + d.d[0], d.t[1] + ": " + d.d[1]); });
    CARDS.forEach(function (c) { add("cards", "البطاقات", c[1] + " — " + c[3], c[2] + " — " + c[4]); });
    MAPS.forEach(function (m) { m.b.forEach(function (b) { add("maps", "الخرائط · " + m.c[1], b.t[0] + ": " + b.k.map(function (k) { return k[0]; }).join(", "), b.t[1] + ": " + b.k.map(function (k) { return k[1]; }).join("، ")); }); });
    allQuestions().forEach(function (x) {
      var q = x.q, a = x.type === "mcq" ? q.o[q.a] : (q.a ? ["True", "صح"] : ["False", "خطأ"]);
      add(x.src === "kahoot" ? "kahoot" : "bank", x.src === "kahoot" ? "الكاهوت" : "بنك الأسئلة", q.q[0] + " → " + a[0], q.q[1] + " ← " + a[1]);
    });
  }
  var srch = document.createElement("div");
  srch.className = "search";
  srch.innerHTML = '<input id="q" type="search" placeholder="🔍 ابحثي في كل الموقع… · Search everything (e.g. HAZOP, PPE, الاستبدال)" autocomplete="off"><div id="qres"></div>';
  $("main").insertBefore(srch, $("main").firstChild);
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hl(s, w) { var i = s.toLowerCase().indexOf(w.toLowerCase()); if (i < 0) return esc(s); return esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + w.length)) + "</mark>" + esc(s.slice(i + w.length)); }
  var qt = null;
  $("#q").addEventListener("input", function () {
    clearTimeout(qt); var v = this.value.trim();
    qt = setTimeout(function () {
      if (!IDX) buildIndex();
      var box = $("#qres");
      if (v.length < 2) { box.innerHTML = ""; srch.classList.remove("open"); return; }
      var w = v.toLowerCase();
      var r = IDX.filter(function (x) { return x.en.toLowerCase().indexOf(w) >= 0 || x.ar.indexOf(v) >= 0; }).slice(0, 30);
      srch.classList.add("open");
      box.innerHTML = '<div class="qcount">' + r.length + (r.length === 30 ? "+" : "") + ' نتيجة · results <button class="qclose" type="button">✕</button></div>' + (r.length ? r.map(function (x) {
        return '<a class="qr" href="#' + x.tab + '"><span class="qtab">' + esc(x.tabAr) + '</span><span class="pair"><span class="en" style="display:block">' + hl(x.en, v) + '</span><span class="ar" style="display:block">' + hl(x.ar, v) + '</span></span></a>';
      }).join("") : '<div class="empty">' + pair("No results", "ما فيه نتائج") + '</div>');
    }, 150);
  });
  $("#qres").addEventListener("click", function (e) {
    if (e.target.closest(".qr") || e.target.closest(".qclose")) { srch.classList.remove("open"); $("#qres").innerHTML = ""; $("#q").value = ""; }
  });

  /* ---------- little extras ---------- */
  function pop(el, txt) {
    var r = el.getBoundingClientRect(), p = document.createElement("span");
    p.className = "pop"; p.textContent = txt;
    p.style.left = (r.left + r.width / 2) + "px"; p.style.top = (r.top + window.scrollY) + "px";
    document.body.appendChild(p); setTimeout(function () { p.remove(); }, 800);
  }
  function confetti() {
    var em = ["🎉", "⭐", "✨", "🎊", "💚", "🧡"];
    for (var i = 0; i < 36; i++) {
      var s = document.createElement("span");
      s.className = "conf"; s.textContent = em[i % em.length];
      s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * .6 + "s"; s.style.fontSize = (16 + Math.random() * 18) + "px";
      document.body.appendChild(s); (function (n) { setTimeout(function () { n.remove(); }, 3200); })(s);
    }
  }
  var top = document.createElement("button");
  top.className = "totop"; top.textContent = "↑"; top.title = "Back to top";
  top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  document.body.appendChild(top);
  window.addEventListener("scroll", function () { top.classList.toggle("show", window.scrollY > 600); }, { passive: true });


  /* ---------- Midterm (done ✅) / Final (remaining ⏳) split ---------- */
  if (st.part !== "mid" && st.part !== "final") st.part = "final";
  var FINAL_AT = new Date("2026-12-15T13:00:00+03:00").getTime();
  var pb = document.createElement("div");
  pb.className = "partbar"; pb.id = "partbar";
  pb.innerHTML =
    '<button data-part="mid" class="pb-mid"><span class="pb-ic">✅</span><span class="pb-tx"><b>جزئية الميد — خلصناها</b><small>Midterm · Done</small></span></button>' +
    '<button data-part="final" class="pb-final"><span class="pb-ic">⏳</span><span class="pb-tx"><b>جزئية الفاينل — باقي</b><small id="pbLeft">Final · Remaining</small></span></button>';
  $("main").insertBefore(pb, $("main").firstChild);
  var pnote = document.createElement("div");
  pnote.id = "partNote"; pnote.className = "partnote";
  pb.parentNode.insertBefore(pnote, pb.nextSibling);
  ["#sumFilter", "#enumFilter", "#defFilter", "#mapFilter", "#fcFilter", "#bankFilter"].forEach(function (id) { var el = $(id); if (el) el.classList.add("partfilt"); });
  function clickF(id, f) { var b = $(id + ' [data-f="' + f + '"]'); if (b && !b.classList.contains("on")) b.click(); }
  function leftText() {
    var ms = FINAL_AT - Date.now();
    if (ms <= 0) return "انتهى الفاينل ✔ · Final done";
    var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
    return "باقي " + d + " يوم و " + h + " ساعة · " + d + "d " + h + "h left";
  }
  function applyPart(p, first) {
    st.part = p; save();
    document.body.classList.toggle("part-mid", p === "mid");
    document.body.classList.toggle("part-final", p === "final");
    $$("#partbar button").forEach(function (b) { b.classList.toggle("on", b.dataset.part === p); });
    $("#pbLeft").textContent = leftText();
    $("#partNote").innerHTML = p === "mid"
      ? pair("✅ Midterm done (8 Dec) — the whole site shows midterm content, for review only.", "✅ خلصنا الميد (8 ديسمبر) — الموقع كله يعرض محتوى الميد، للمراجعة بس.")
      : pair("⏳ Final: Tue 15 Dec · 1:00 PM — the whole site shows final content only.", "⏳ الفاينل: الثلاثاء 15 ديسمبر · 1:00 الظهر — الموقع كله يعرض محتوى الفاينل بس.");
    clickF("#sumFilter", p); clickF("#enumFilter", p); clickF("#defFilter", p); clickF("#mapFilter", p); clickF("#fcFilter", p);
    var bm = $("#bankFilter [data-f=mistakes]");
    if (!(bm && bm.classList.contains("on"))) clickF("#bankFilter", p);
    HS.setKahootPart(p);
    if (!first) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  pb.addEventListener("click", function (e) { var b = e.target.closest("[data-part]"); if (b) applyPart(b.dataset.part); });
  setInterval(function () { var el = $("#pbLeft"); if (el) el.textContent = leftText(); }, 60000);
  /* ---------- wire up ---------- */
  document.addEventListener("hs:render", function (e) {
    if (e.detail === "summary") decorateSummary();
    else if (e.detail === "maps") decorateMaps();
    else if (e.detail === "card") decorateCard();
  });
  applySettings(); applyPart(st.part, true); decorateSummary(); decorateMaps(); decorateCard(); refreshStats();
})();
