"""Import the program calendar (sessions, holidays, events) from the AI Club smart screen
(AfnanAljohani/Afnan, branch gh-pages, ai-club-screen/index.html) into data/calendar.json.

  python3 tools/import_calendar.py path/to/ai-club-screen/index.html
"""
import json, re, sys
from pathlib import Path

src = Path(sys.argv[1]).read_text(encoding="utf-8")
def line(name):
    i = src.index(f"const {name}="); return src[i + len(f"const {name}="): src.index("\n", i)].rstrip(";")
sessions = json.loads(line("SESSIONS"))
def js_array(name):
    i = src.index(f"const {name}=["); j = src.index("\n];", i)
    body = src[i + len(f"const {name}="): j + 2]
    body = re.sub(r"//.*", "", body)
    body = re.sub(r"([{,]\s*)([a-zA-Z_]+):", r'\1"\2":', body).replace("'", '"')
    body = re.sub(r",\s*([\]}])", r"\1", body)
    return json.loads(body)
holidays, events = js_array("HOLIDAYS"), js_array("EVENTS")
colors = json.loads(line("UNIT_COL").replace("'", '"'))
out = {"source": "https://afnanaljohani.github.io/Afnan/ai-club-screen/?v=5#calendar",
       "sessions": [{"d": r[0], "w": r[1], "s": r[2], "unit": r[3], "t": r[4], "who": r[5], "mode": r[6]} for r in sessions],
       "holidays": [{"from": h["from"], "to": h["to"], "name": {"ar": h["name"][0], "en": h["name"][1]}} for h in holidays],
       "events": [{"d": e["d"], "kind": e["kind"], "time": e.get("time", ""), "t": {"ar": e["t"][0], "en": e["t"][1]}} for e in events],
       "colors": colors}
p = Path(__file__).resolve().parent.parent / "data" / "calendar.json"
p.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(p.name, len(out["sessions"]), "sessions,", len(holidays), "holidays,", len(events), "events")
