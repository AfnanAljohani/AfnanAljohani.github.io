"""Build data/innovatics.json for the study hub from:
  gen/innovatics/week-XX.json   weekly notes written from the slides (summary, sessions, concepts, map, MCQs, drill)
  data/innovatics-files.json    file list per week (tools/inventory.py); files are listed, not published
  data/calendar.json            program plan (tools/import_calendar.py): dates and instructor per session

  python3 tools/build_innovatics.py
"""
import json, re
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
ACC = ["#3fe0ff", "#5cf0b4", "#ffc65c", "#ff6b81", "#b48cff", "#7fb3ff", "#ff9f5c", "#5ce1c6", "#e36fb0"]
files = {int(k): v for k, v in json.loads((HERE / "data" / "innovatics-files.json").read_text(encoding="utf-8")).items()}
cal = json.loads((HERE / "data" / "calendar.json").read_text(encoding="utf-8"))
STOP = {"and", "the", "for", "with", "data", "pyth", "sessi", "prepa", "proce", "innov", "intro", "day"}
words = lambda s: {w[:5] for w in re.findall(r"[a-z]{3,}", (s or "").lower())} - STOP

def assign(keys, plan):
    """Best one-to-one match of course sessions to plan rows (weighted word overlap, brute force)."""
    from itertools import permutations
    def pw(r):  # plan words + acronyms of each "|" part, e.g. Principal Component Analysis -> pca
        acr = {"".join(w[0] for w in re.findall(r"[A-Za-z]{3,}", part)).lower() for part in r["t"].split("|")}
        return words(r["t"]) | {a for a in acr if len(a) >= 3}
    df = {}
    for r in plan:
        for w in pw(r): df[w] = df.get(w, 0) + 1
    score = lambda k, r: sum(k.get(w, 0) / df[w] for w in set(k) & pw(r))
    slots = plan + [None] * max(0, len(keys) - len(plan))
    best, pick = -1, None
    for perm in permutations(range(len(slots)), len(keys)):
        sc = sum(score(k, slots[j]) for k, j in zip(keys, perm) if slots[j])
        if sc > best: best, pick = sc, perm
    return [slots[j] if slots[j] and score(k, slots[j]) > 0 else None for k, j in zip(keys, pick or [])]
KIND = {"slides": {"ar": "سلايدات", "en": "Slides"}, "code": {"ar": "كود", "en": "Code"}, "data": {"ar": "داتا", "en": "Data"},
        "doc": {"ar": "مستند", "en": "Document"}, "report": {"ar": "تقرير HTML", "en": "HTML report"}, "tableau": {"ar": "Tableau", "en": "Tableau"},
        "image": {"ar": "صورة", "en": "Image"}, "other": {"ar": "ملف", "en": "File"}}

def size(b): return f"{b / 1048576:.1f} MB" if b >= 1048576 else f"{max(1, b // 1024)} KB"
def item(f):
    d = {"name": f["name"], "kind": f["kind"], "ext": f["ext"], "size": size(f["size"])}
    if f.get("pages"): d["pages"] = f["pages"]
    if f.get("student"): d["student"] = True
    if f.get("folder"): d["folder"] = f["folder"]
    return d

units, questions, drill, maps, library, ih_sessions, ih_topics, ih_emph = [], [], [], [], [], [], {}, []
for n in sorted(files):
    gp = HERE / "gen" / "innovatics" / f"week-{n:02d}.json"
    g = json.loads(gp.read_text(encoding="utf-8")) if gp.exists() else {}
    F = files[n]
    dl = g.get("downloads", {}).get("files", {})  # files published for download (only when she asks)
    sdl = g.get("downloads", {}).get("sessions", {})
    def it(f):  # a download link if this file was published: "session/name" first, then the bare name
        u = dl.get(f'{f["session"]}/{f["name"]}') or dl.get(f["name"])
        return {**item(f), **({"url": u} if u else {})}
    plan = [r for r in cal["sessions"] if r["w"] == n and not r["s"].startswith("Exam")]
    ids = [s["id"] for s in g.get("sessions", [])] or sorted({f["session"] for f in F if re.match(r"\d", f["session"])}, key=lambda x: float(x))
    stitle = {f["session"]: f["sessionTitle"] for f in F if f["sessionTitle"]}
    sessions = []
    deckw = lambda sid: set().union(*[words(f["name"]) for f in F if f["session"] == sid and f["kind"] == "slides"] or [set()])
    keys = [{**{w: 1 for w in deckw(sid)}, **{w: 3 for w in words(stitle.get(sid, ""))}} for sid in ids]
    matched = assign(keys, plan) if plan else [None] * len(ids)
    for sid, best in zip(ids, matched):
        gs = next((s for s in g.get("sessions", []) if s["id"] == sid), {})
        if gs.get("who"):  # the notes override the plan row (date stays empty unless given)
            best = {"d": gs.get("date"), "who": gs["who"], "mode": gs.get("mode"), "t": gs.get("planTopic"), "unit": None}
        ih = bool(best and "ihsan" in best["who"].lower())
        sessions.append({
            "id": sid, "title": gs.get("title") or {"en": stitle.get(sid, sid), "ar": stitle.get(sid, sid)},
            "summary": gs.get("summary"), "points": gs.get("points", []), "hw": gs.get("hw"), "download": sdl.get(sid), "deck": gs.get("deck"),
            "date": best["d"] if best else None, "who": best["who"] if best else None, "mode": best["mode"] if best else None,
            "planTopic": best["t"] if best else None,
            "unit": best["unit"] if best else None, "ihsan": ih,
            "files": [it(f) for f in F if f["session"] == sid]})
        if ih: ih_sessions.append((n, sessions[-1]))
    if g.get("ihsanTopic"): ih_topics[n] = g["ihsanTopic"]
    ih_emph += [{"text": e, "unit": f"w{n}"} for e in g.get("ihsanEmphasis", [])]
    extras = []
    for key, h in (("week", {"ar": "ملفات الأسبوع (الأجندة والمراجعة)", "en": "Week materials (agenda & recap)"}), ("labs", {"ar": "اللابات الأسبوعية", "en": "Weekly labs"})):
        fs = [it(f) for f in F if f["session"] == key]
        if fs: extras.append({"key": key, "h": g.get("extrasTitle", {}).get(key) or h, "files": fs})
    dates = sorted(r["d"] for r in plan)
    uid = f"w{n}"
    title = g.get("title", {"en": f"Week {n}", "ar": f"الأسبوع {n}"})
    ihs = {s["id"] for s in sessions if s["ihsan"]}
    units.append({
        "id": uid, "kind": "week", "n": n, "acc": ACC[(n - 1) % len(ACC)], "title": title,
        "bigIdea": g.get("bigIdea", {"en": "", "ar": ""}), "concepts": g.get("concepts", []), "tags": [],
        "inCode": g.get("inCode", []), "mistakes": g.get("mistakes", []), "quiz": g.get("quiz", []), "map": g.get("map"),
        "starters": g.get("starters", {"en": [], "ar": []}), "sessions": sessions, "extras": extras,
        "dates": {"from": dates[0], "to": dates[-1]} if dates else None, "who": g.get("who") or sorted({r["who"] for r in plan if r["who"]}),
        "slides": [], "code": [], "posts": [], "decks": [], "ready": bool(g),
        "download": g.get("downloads", {}).get("all"), "figures": g.get("figures", []),
        "counts": {k: sum(1 for f in F if f["kind"] == k) for k in ("slides", "code", "data")},
    })
    for i, q in enumerate(g.get("practice", [])):
        questions.append({"id": f"innovatics-w{n}-{i}", "sec": uid, "lvl": q.get("lvl", "m"), "q": q["q"], "c": q.get("c", ""), "o": q["o"],
                          "a": q["a"], "e": q["e"], "tq": q.get("tq", ""), "to": q.get("to"), "session": q.get("session"),
                          "slide": q.get("slide"), "ihsan": q.get("session") in ihs})
    drill += [{"sec": uid, "q": q["q"], "tq": q.get("tq", ""), "c": q.get("c", ""), "o": q["o"], "a": q["a"], "f": q["f"]} for q in g.get("drill", [])]
    if g.get("map"):
        maps.append({"key": uid, "title": {"ar": f"الأسبوع {n}", "en": f"Week {n}"}, "center": g["map"]["root"],
                     "branches": [{"h": b["label"], "items": [c["label"] for c in b.get("children", [])]} for b in g["map"]["branches"]]})
    items = []
    for s in sessions:
        decks = [f for f in s["files"] if f["kind"] == "slides" and not f.get("student")]
        main = max(decks, key=lambda f: f.get("pages", 0), default=None)
        for f in decks:
            items.append({"url": None, "name": f["name"], "d": {"ar": f"جلسة {s['id']} · {f.get('pages', '?')} شريحة", "en": f"Session {s['id']} · {f.get('pages', '?')} slides"}, "prio": f is main})
        nb = [f for f in s["files"] if f["ext"] == "ipynb"]
        if nb: items.append({"url": None, "name": {"ar": f"{len(nb)} نوتبوك · جلسة {s['id']}", "en": f"{len(nb)} notebooks · session {s['id']}"}, "d": {"ar": "، ".join(f["name"] for f in nb[:4]) + ("…" if len(nb) > 4 else ""), "en": ", ".join(f["name"] for f in nb[:4]) + ("…" if len(nb) > 4 else "")}, "prio": False})
    other = sum(1 for f in F if f["kind"] not in ("slides",) and f["ext"] != "ipynb")
    if other: items.append({"url": None, "name": {"ar": f"{other} ملف داتا وأكواد SQL ومستندات", "en": f"{other} data, SQL and document files"}, "d": {"ar": "كلها في تبويب «الجلسات والملفات» بصفحة الأسبوع", "en": "All listed in the week page's Sessions & files tab"}, "prio": False})
    if g.get("downloads", {}).get("all"):
        a = g["downloads"]["all"]
        items.insert(0, {"url": a["url"], "name": {"ar": f"تحميل كل ملفات الأسبوع {n} (zip · {a['size']})", "en": f"Download all week {n} files (zip · {a['size']})"}, "d": a["label"], "prio": True})
    library.append({"h": {"ar": f"الأسبوع {n} · {title['ar']}", "en": f"Week {n} · {title['en']}"}, "items": items})

exams = {}
for r in cal["sessions"]:
    if r["s"].startswith("Exam"): exams.setdefault(r["s"], []).append(r["d"])
fmt = lambda d: f"{int(d[8:])}/{int(d[5:7])}/{d[:4]}"
ex_txt = " · ".join(f"{k}: {fmt(v[0])}–{fmt(v[-1])}" for k, v in exams.items())
first, last9 = units[0]["dates"]["from"], units[-1]["dates"]["to"]
ih_teach = []
for n, s in ih_sessions:  # one line per dated session; a week with an ihsanTopic gets a single line
    if n in ih_topics:
        if not any(t.get("w") == n for t in ih_teach):
            k = sum(1 for m, _ in ih_sessions if m == n)
            ih_teach.append({"w": n, "ar": f"الأسبوع {n} · {k} دفاتر: {ih_topics[n]['ar']}", "en": f"{ih_topics[n]['en']} (week {n} · {k} notebooks)"})
    else:
        d = f" · {fmt(s['date'])}" if s.get("date") else ""
        ih_teach.append({"w": n, "ar": f"جلسة {s['id']}{d}: {s['planTopic']}", "en": f"{s['planTopic']} (session {s['id']}{d})"})

out = {
    "id": "innovatics", "name": {"ar": "AI InnovatiCS", "en": "AI InnovatiCS"},
    "sub": {"ar": "برنامج Build AI · InnovatiCS", "en": "Build AI program · InnovatiCS"}, "logo": "assets/innovatics.png", "demo": False,
    "unitWord": {"ar": "أسبوع", "en": "week"},
    "note": {"ar": "الملخصات والخرائط والأسئلة مكتوبة من سلايدات ودفاتر كل أسبوع. الملفات الأصلية ما انرفعت على الموقع، وأسماؤها موجودة في كل أسبوع.",
             "en": "Summaries, maps and questions are written from each week's slides and notebooks. The original files aren't published here; each week lists them by name."},
    "overview": {
        "tiles": [
            {"k": {"ar": "البرنامج", "en": "Program"}, "v": {"ar": "Build AI", "en": "Build AI"}, "p": {"ar": "من InnovatiCS ضمن دبلوم EWA", "en": "by InnovatiCS, part of the EWA diploma"}},
            {"k": {"ar": "الأسابيع", "en": "Weeks"}, "v": {"ar": f"{len(units)} " + ("أسابيع" if len(units) <= 10 else "أسبوعًا"), "en": f"{len(units)} weeks"}, "p": {"ar": f"من {fmt(first)} إلى {fmt(last9)}", "en": f"{fmt(first)} to {fmt(last9)}"}},
            {"k": {"ar": "الجلسات", "en": "Sessions"}, "v": {"ar": str(sum(len(u["sessions"]) for u in units)), "en": str(sum(len(u["sessions"]) for u in units))}, "p": {"ar": "لكل جلسة ملخص ونقاط", "en": "Each with a summary and key points"}},
            {"k": {"ar": "الملفات", "en": "Files"}, "v": {"ar": f"{sum(u['counts']['slides'] for u in units)} سلايدات", "en": f"{sum(u['counts']['slides'] for u in units)} decks"}, "p": {"ar": f"{sum(u['counts']['code'] for u in units)} ملف كود · {sum(u['counts']['data'] for u in units)} ملف داتا", "en": f"{sum(u['counts']['code'] for u in units)} code files · {sum(u['counts']['data'] for u in units)} data files"}},
        ],
        "confirmed": [
            {"ar": f"أسابيع الاختبارات في خطة البرنامج: {ex_txt}", "en": f"Exam weeks in the program plan: {ex_txt}"},
            {"ar": "كل أسبوع اختبار فيه: مراجعة البرنامج، ملخص الكتاب، اختبار المصطلحات، اختبار المفاهيم، والاختبار العملي.", "en": "Each exam week has: program recap, book summary, terminology exam, concepts exam, and a hands-on exam."},
            {"ar": "د. إحسان يقدّم: " + "، ".join(t["ar"] for t in ih_teach), "en": "Dr. Ihsan teaches: " + "; ".join(t["en"] for t in ih_teach)},
        ],
        "unknown": [
            {"ar": "عدد أسئلة كل اختبار وتوزيعها على الأسابيع.", "en": "How many questions each exam has and how they spread across weeks."},
            {"ar": "ساعات مكتب د. إحسان وطريقة التواصل معه.", "en": "Dr. Ihsan's office hours and how to reach him."},
        ],
    },
    "ihsan": {
        "name": {"ar": "د. إحسان", "en": "Dr. Ihsan"}, "initials": "IH", "plan": "Prof. Ihsan Hawke",
        "profile": [
            {"k": {"ar": "يدرّس", "en": "Teaches"}, "v": {"ar": " · ".join(t["ar"] for t in ih_teach), "en": " · ".join(t["en"] for t in ih_teach)} if ih_teach else None,
             "items": [{"ar": t["ar"], "en": t["en"]} for t in ih_teach]},
            {"k": {"ar": "الاسم في خطة البرنامج", "en": "Name in the program plan"}, "v": {"ar": "Prof. Ihsan Hawke", "en": "Prof. Ihsan Hawke"}},
            {"k": {"ar": "التواصل", "en": "Contact"}, "v": None},
            {"k": {"ar": "ساعات المكتب", "en": "Office hours"}, "v": None},
        ],
        "sessions": [{"unit": f"w{n}", "id": s["id"], "title": s["title"], "planTopic": s["planTopic"], "date": s["date"], "mode": s["mode"], "summary": s["summary"], "points": s["points"], "hw": s["hw"], "download": s.get("download"), "n": n} for n, s in ih_sessions],
        "files": [{"unit": f"w{n}", "session": s["id"], "type": f["kind"], "name": f["name"], "url": f.get("url")} for n, s in ih_sessions for f in s["files"]],
        "posts": [], "emphasis": ih_emph,
    },
    "units": units, "maps": maps,
    "sections": {u["id"]: {"ar": f"الأسبوع {u['n']}", "en": f"Week {u['n']}"} for u in units},
    "mistakesKey": "sh_innovatics_mis", "questions": questions,
    "fast": {"note": {"ar": "عدّلي الأرقام حسب الاختبار لما تتأكد تفاصيله.", "en": "Adjust these numbers once the exam details are confirmed."},
             "pace": [{"v": "60s", "ar": "لكل سؤال", "en": "per question"}, {"v": "40s", "ar": "هدفك للسؤال السهل", "en": "target for easy ones"},
                      {"v": "5 min", "ar": "آخر الوقت للمراجعة", "en": "kept for the final check"}],
             "tips": [], "drill": drill},
    "library": library,
    "telegramNote": {"ar": "الملفات الأصلية عندك في ملفات الأسابيع المضغوطة، وما انرفعت على الموقع.", "en": "The original files are in your weekly zip folders; they are not published here."},
    "unsorted": [],
}
p = HERE / "data" / "innovatics.json"
p.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(p.name, p.stat().st_size, "bytes:", len(units), "weeks,", sum(u["ready"] for u in units), "with notes,", len(questions), "MCQs,", len(drill), "drill,", len(ih_sessions), "Ihsan sessions")
