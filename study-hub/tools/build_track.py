"""Build data/<track>.json for the study hub from:
  data/<track>-index.json      (made by tools/ingest.py: slides, code, Telegram posts)
  gen/<track>/week-XX.json     (summaries + concept maps per week, written from the slides)
  gen/<track>/practice.json    (MCQs with Arabic translation + one-minute drill)

  python3 tools/build_track.py innovatics --name "AI InnovatiCS" [--demo]
"""
import argparse, json, re
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
ACC = ["#3fe0ff", "#5cf0b4", "#ffc65c", "#ff6b81", "#b48cff", "#7fb3ff", "#ff9f5c", "#5ce1c6"]
EMPH = re.compile(r"important|exam|quiz|focus|مهم|الاختبار|اختبار|ركّز|ركز", re.I)

ap = argparse.ArgumentParser()
ap.add_argument("track"); ap.add_argument("--name", required=True); ap.add_argument("--demo", action="store_true")
a = ap.parse_args()
T = a.track
idx = json.loads((HERE / "data" / f"{T}-index.json").read_text(encoding="utf-8"))
gdir = HERE / "gen" / T
practice = json.loads((gdir / "practice.json").read_text(encoding="utf-8")) if (gdir / "practice.json").exists() else {"questions": [], "drill": []}

units, library, ih_files, ih_posts = [], [], [], []
for k in sorted(idx["weeks"], key=int):
    W, n = idx["weeks"][k], int(k)
    gp = gdir / f"week-{n:02d}.json"
    g = json.loads(gp.read_text(encoding="utf-8")) if gp.exists() else {}
    slides, decks = [], []
    for d in W["decks"]:
        decks.append({"name": d["name"], "pdf": d.get("pdf"), "count": len(d["pages"]), "ihsan": d.get("ihsan", False)})
        for p in d["pages"]:
            slides.append({"img": f"{d['dir']}/s{p['n']:02d}.webp", "deck": d["name"], "n": len(slides) + 1, "text": p["text"]})
    code = [{x: c[x] for x in ("name", "path", "kind", "content", "cells", "ihsan") if x in c} for c in W["code"]]
    posts = [{"date": p["date"], "text": p["text"], "ihsan": p.get("ihsan", False)} for p in W["posts"]]
    uid = f"w{n}"
    units.append({
        "id": uid, "kind": "week", "n": n, "acc": ACC[(n - 1) % len(ACC)],
        "title": g.get("title", {"en": f"Week {n}", "ar": f"الأسبوع {n}"}),
        "bigIdea": g.get("bigIdea", {"en": "", "ar": ""}),
        "concepts": g.get("concepts", []), "tags": g.get("tags", []), "inCode": g.get("inCode", []),
        "mistakes": g.get("mistakes", []), "quiz": g.get("quiz", []), "map": g.get("map"),
        "starters": g.get("starters", {"en": [], "ar": []}),
        "slides": slides, "decks": decks, "code": code, "posts": posts, "ready": bool(g),
    })
    items = [{"url": d["pdf"], "name": d["name"], "d": {"ar": f"{d['count']} شريحة", "en": f"{d['count']} slides"}, "prio": i == 0}
             for i, d in enumerate(decks)]
    items += [{"url": c["path"], "name": c["name"], "d": {"ar": "كود بايثون", "en": "Python code"}, "prio": False} for c in code]
    if posts:
        items.append({"url": None, "name": {"ar": f"{len(posts)} منشور تيليجرام", "en": f"{len(posts)} Telegram posts"},
                      "d": {"ar": "في تبويب الإعلانات بصفحة الأسبوع", "en": "In the week page's Announcements tab"}, "prio": False})
    library.append({"h": {"ar": f"الأسبوع {n} · {units[-1]['title']['ar']}", "en": f"Week {n} · {units[-1]['title']['en']}"}, "items": items})
    for d in decks:
        if d["ihsan"]: ih_files.append({"unit": uid, "type": "slides", "name": d["name"], "url": d["pdf"]})
    for c in code:
        if c.get("ihsan"): ih_files.append({"unit": uid, "type": "code", "name": c["name"], "url": c["path"]})
    for p in posts:
        if p["ihsan"]: ih_posts.append({"unit": uid, **p})

maps = [{"key": u["id"], "title": {"ar": f"الأسبوع {u['n']}", "en": f"Week {u['n']}"},
         "center": u["map"]["root"],
         "branches": [{"h": b["label"], "items": [c["label"] for c in b.get("children", [])]} for b in u["map"]["branches"]]}
        for u in units if u.get("map")]

qs = [{"id": f"{T}-{i}", "sec": q["unit"], "lvl": q.get("lvl", "m"), "q": q["q"], "c": q.get("c", ""), "o": q["o"], "a": q["a"],
       "e": q["e"], "tq": q.get("tq", ""), "to": q.get("to"), "slide": q.get("slide"), "ihsan": q.get("ihsan", False)}
      for i, q in enumerate(practice["questions"])]
drill = [{"sec": q["unit"], "q": q["q"], "tq": q.get("tq", ""), "c": q.get("c", ""), "o": q["o"], "a": q["a"], "f": q["f"]} for q in practice["drill"]]

n_sl = sum(len(u["slides"]) for u in units); n_cd = sum(len(u["code"]) for u in units); n_po = sum(len(u["posts"]) for u in units)
out = {
    "id": T, "name": {"ar": a.name, "en": a.name},
    "sub": {"ar": "برنامج Build AI · InnovatiCS", "en": "Build AI program · InnovatiCS"},
    "logo": "assets/innovatics.png", "demo": a.demo,
    "unitWord": {"ar": "أسبوع", "en": "week"},
    "note": {"ar": "المحتوى الحالي تجريبي لعرض شكل المنصة، وينتبدل بملفات الدورة الحقيقية أول ما ترفعينها.",
             "en": "The current content is a demo of the layout. It gets replaced by the real course files once you upload them."} if a.demo else None,
    "overview": {
        "tiles": [
            {"k": {"ar": "البرنامج", "en": "Program"}, "v": {"ar": "Build AI", "en": "Build AI"}, "p": {"ar": "من InnovatiCS", "en": "by InnovatiCS"}},
            {"k": {"ar": "المدرّب", "en": "Instructor"}, "v": {"ar": "د. إحسان", "en": "Dr. Ihsan"}, "p": {"ar": "قسمه بعد هذا مباشرة", "en": "His section is right below"}},
            {"k": {"ar": "الأسابيع", "en": "Weeks"}, "v": {"ar": str(len(units)), "en": str(len(units))}, "p": {"ar": "تزيد تلقائيًا مع كل ملفات جديدة", "en": "Grows with every new upload"}},
            {"k": {"ar": "الملفات", "en": "Files"}, "v": {"ar": f"{n_sl} شريحة", "en": f"{n_sl} slides"}, "p": {"ar": f"{n_cd} ملف كود · {n_po} منشور", "en": f"{n_cd} code files · {n_po} posts"}},
        ],
        "confirmed": [
            {"ar": "السلايدات وملفات البايثون تنزل على المنصة كل أسبوع.", "en": "Slides and Python files are posted on the platform every week."},
            {"ar": "الإعلانات والتنبيهات تجي في قناة تيليجرام الدورة.", "en": "Announcements and reminders come through the course Telegram channel."},
        ],
        "unknown": [
            {"ar": "شكل الاختبار النهائي وموعده.", "en": "The final exam's format and date."},
            {"ar": "ساعات مكتب د. إحسان وطريقة التواصل معه.", "en": "Dr. Ihsan's office hours and how to reach him."},
        ],
    },
    "ihsan": {
        "name": {"ar": "د. إحسان", "en": "Dr. Ihsan"}, "initials": "DI",
        "profile": [
            {"k": {"ar": "يدرّس", "en": "Teaches"}, "v": None},
            {"k": {"ar": "التواصل", "en": "Contact"}, "v": None},
            {"k": {"ar": "ساعات المكتب", "en": "Office hours"}, "v": None},
        ],
        "files": ih_files, "posts": sorted(ih_posts, key=lambda p: p["date"], reverse=True),
        "emphasis": [p for p in ih_posts if EMPH.search(p["text"])],
    },
    "units": units, "maps": maps,
    "sections": {u["id"]: {"ar": f"الأسبوع {u['n']}", "en": f"Week {u['n']}"} for u in units},
    "mistakesKey": f"sh_{T}_mis", "questions": qs,
    "fast": {"note": {"ar": "عدّلي الأرقام حسب اختبار الدورة لما يتأكد.", "en": "Adjust these numbers once the course exam is confirmed."},
             "pace": [{"v": "60s", "ar": "لكل سؤال", "en": "per question"}, {"v": "40s", "ar": "هدفك للسؤال السهل", "en": "target for easy ones"},
                      {"v": "5 min", "ar": "آخر الوقت للمراجعة", "en": "kept for the final check"}],
             "tips": [], "drill": drill},
    "library": library,
    "telegramNote": {"ar": "المنشورات النصية في تبويب «الإعلانات» بكل أسبوع.", "en": "Text posts are in each week's Announcements tab."},
    "unsorted": idx["unsorted"], "generated": idx["generated"],
}
p = HERE / "data" / f"{T}.json"
p.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(p.name, p.stat().st_size, "bytes:", len(units), "weeks,", len(qs), "questions,", len(drill), "drill,", len(ih_files), "Ihsan files")
