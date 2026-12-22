"""Ingest raw course materials into the study hub (one track at a time).

  python3 tools/ingest.py <raw_dir> . --track innovatics [--start YYYY-MM-DD]

raw_dir/platform/...   files downloaded from the learning platform
raw_dir/telegram/      Telegram Desktop export, JSON format (result.json + files/)

Outputs (safe to re-run, incremental by file hash):
  content/<track>/week-XX/slides/<deck>.pdf + <deck>/sNN.webp (one image per slide)
  content/<track>/week-XX/code/<file>
  content/<track>/unsorted/<file>
  data/<track>-index.json          slide text, code, posts per week (+ Dr. Ihsan tags)
  tools/reports/<track>-ingest-report.md
"""
import argparse, hashlib, json, re, shutil, subprocess, sys, tempfile
from datetime import datetime, date
from pathlib import Path

import pymupdf

SLIDE_EXT = {".pdf", ".pptx", ".ppt"}
CODE_EXT = {".py", ".ipynb"}
IHSAN_RE = re.compile(r"ihsan|إحسان|احسان", re.I)
WEEK_RE = re.compile(r"(?:week|wk|module|lecture|lec|unit|session|الأسبوع|اسبوع|أسبوع)\s*[-_#.]?\s*(\d{1,2})", re.I)

def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()

def week_from_text(s):
    m = WEEK_RE.search(s or "")
    return int(m.group(1)) if m else None

def week_from_date(d, start):
    if not (d and start): return None
    days = (d - start).days
    return days // 7 + 1 if days >= 0 else None

def tg_text(t):
    if isinstance(t, str): return t
    return "".join(x if isinstance(x, str) else x.get("text", "") for x in (t or []))

def slug(s):
    s = re.sub(r"[^\w\-]+", "-", s, flags=re.U).strip("-").lower()
    return s or "deck"

def collect(raw, start):
    items, posts = [], []
    plat = raw / "platform"
    if plat.exists():
        for p in sorted(plat.rglob("*")):
            if p.is_file() and p.suffix.lower() in SLIDE_EXT | CODE_EXT:
                rel = str(p.relative_to(plat))
                items.append({"src": "platform", "path": p, "week": week_from_text(rel), "date": None, "hint": rel,
                              "ihsan": bool(IHSAN_RE.search(rel))})
    tg = raw / "telegram"
    rj = tg / "result.json"
    if rj.exists():
        data = json.loads(rj.read_text(encoding="utf-8"))
        for m in data.get("messages", []):
            if m.get("type") != "message": continue
            text = tg_text(m.get("text")).strip()
            who = " ".join(str(m.get(k) or "") for k in ("from", "author", "signature"))
            d = datetime.fromisoformat(m["date"]).date() if m.get("date") else None
            f = m.get("file")
            if f and not str(f).startswith("(File not included"):
                p = tg / f
                if p.exists() and p.suffix.lower() in SLIDE_EXT | CODE_EXT:
                    wk = week_from_text(text) or week_from_text(p.name) or week_from_date(d, start)
                    items.append({"src": "telegram", "path": p, "week": wk, "date": str(d), "hint": text or p.name,
                                  "ihsan": bool(IHSAN_RE.search(who + " " + text + " " + p.name))})
            elif len(text) >= 15:
                wk = week_from_text(text) or week_from_date(d, start)
                posts.append({"week": wk, "date": str(d) if d else "", "text": text, "id": m.get("id"),
                              "ihsan": bool(IHSAN_RE.search(who + " " + text))})
    return items, posts

def to_pdf(p, tmp):
    if p.suffix.lower() == ".pdf": return p
    subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", str(tmp), str(p)],
                   check=True, capture_output=True, timeout=300)
    return Path(tmp) / (p.stem + ".pdf")

def render_deck(pdf, out_dir, width=1280):
    out_dir.mkdir(parents=True, exist_ok=True)
    pages = []
    with pymupdf.open(pdf) as doc:
        for i, page in enumerate(doc, 1):
            img = out_dir / f"s{i:02d}.webp"
            if not img.exists():
                zoom = width / page.rect.width
                pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
                from PIL import Image
                Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(img, "WEBP", quality=80)
            text = re.sub(r"[ \t]+", " ", page.get_text("text")).strip()
            pages.append({"n": i, "text": text})
    return pages

def read_code(p):
    raw = p.read_text(encoding="utf-8", errors="replace")
    if p.suffix.lower() != ".ipynb":
        return {"kind": "py", "content": raw}
    nb = json.loads(raw)
    cells = []
    for c in nb.get("cells", []):
        src = "".join(c.get("source", []))
        outs = []
        for o in c.get("outputs", []):
            if "text" in o: outs.append("".join(o["text"]))
            elif "data" in o and "text/plain" in o["data"]: outs.append("".join(o["data"]["text/plain"]))
        cells.append({"type": c.get("cell_type"), "source": src, "outputs": outs})
    return {"kind": "ipynb", "cells": cells}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("raw"); ap.add_argument("site")
    ap.add_argument("--track", required=True)
    ap.add_argument("--start", help="course start date YYYY-MM-DD, used to date Telegram posts into weeks")
    a = ap.parse_args()
    raw, site, T = Path(a.raw), Path(a.site), a.track
    inst = site / "data" / "instructors.json"
    tagged = set(json.loads(inst.read_text(encoding="utf-8")).get(T, {}).get("ihsan", [])) if inst.exists() else set()
    start = date.fromisoformat(a.start) if a.start else None
    items, posts = collect(raw, start)

    # de-duplicate by content hash, platform wins
    seen, dupes, uniq = {}, [], []
    for it in sorted(items, key=lambda x: x["src"] != "platform"):
        h = sha(it["path"]); it["sha"] = h
        it["ihsan"] = it.get("ihsan") or it["path"].name in tagged
        if h in seen:
            seen[h]["ihsan"] = seen[h]["ihsan"] or it["ihsan"]
            dupes.append((it, seen[h])); continue
        seen[h] = it; uniq.append(it)

    index = {"generated": datetime.now().isoformat(timespec="seconds"), "weeks": {}, "unsorted": []}
    warn = []
    with tempfile.TemporaryDirectory() as tmp:
        for it in uniq:
            p, wk = it["path"], it["week"]
            if not wk:
                dst = site / "content" / T / "unsorted" / p.name
                dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(p, dst)
                index["unsorted"].append({"name": p.name, "path": str(dst.relative_to(site)), "from": it["src"], "hint": it["hint"], "ihsan": it["ihsan"]})
                continue
            W = index["weeks"].setdefault(str(wk), {"decks": [], "code": [], "posts": []})
            wdir = site / "content" / T / f"week-{wk:02d}"
            if p.suffix.lower() in SLIDE_EXT:
                try:
                    pdf = to_pdf(p, tmp)
                except Exception as e:
                    warn.append(f"Could not convert {p.name} to PDF ({e}). Convert it yourself and re-run.")
                    continue
                d = wdir / "slides" / slug(p.stem)
                pages = render_deck(pdf, d)
                shutil.copy2(pdf, d.with_suffix(".pdf"))
                W["decks"].append({"name": p.stem, "dir": str(d.relative_to(site)), "pdf": str(d.with_suffix(".pdf").relative_to(site)),
                                   "from": it["src"], "ihsan": it["ihsan"], "pages": pages})
            else:
                dst = wdir / "code" / p.name
                dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(p, dst)
                W["code"].append({"name": p.name, "path": str(dst.relative_to(site)), "from": it["src"], "ihsan": it["ihsan"], **read_code(p)})
    for po in posts:
        if po["week"]:
            index["weeks"].setdefault(str(po["week"]), {"decks": [], "code": [], "posts": []})["posts"].append(po)
        else:
            index["unsorted"].append({"name": "Telegram post", "from": "telegram", "hint": po["text"][:120], "ihsan": po["ihsan"]})

    (site / "data").mkdir(parents=True, exist_ok=True)
    (site / "data" / f"{T}-index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")

    ih = [d["name"] for W in index["weeks"].values() for d in W["decks"] if d.get("ihsan")] + \
         [c["name"] for W in index["weeks"].values() for c in W["code"] if c.get("ihsan")]
    ihp = sum(1 for W in index["weeks"].values() for p in W["posts"] if p.get("ihsan"))
    r = [f"# Ingest report: {T}", "", f"Generated: {index['generated']}", "", "## Files per week", ""]
    for k in sorted(index["weeks"], key=int):
        W = index["weeks"][k]
        r.append(f"- **Week {k}**: {len(W['decks'])} deck(s) / {sum(len(d['pages']) for d in W['decks'])} slides, "
                 f"{len(W['code'])} code file(s), {len(W['posts'])} Telegram post(s)")
        for d in W["decks"]: r.append(f"  - slides: {d['name']} ({d['from']})")
        for c in W["code"]: r.append(f"  - code: {c['name']} ({c['from']})")
    r += ["", "## Dr. Ihsan's items", "", f"- files: {', '.join(ih) or 'none'}", f"- Telegram posts: {ihp}"]
    r += ["", "## Duplicates removed", ""]
    r += [f"- {d.get('path').name} from {d['src']} = {k['path'].name} from {k['src']} (kept {k['src']})" for d, k in dupes] or ["- none"]
    r += ["", "## Unsorted (assign manually)", ""]
    r += [f"- {u['name']} ({u['from']}): {u['hint']}" for u in index["unsorted"]] or ["- none"]
    if warn: r += ["", "## Warnings", ""] + [f"- {w}" for w in warn]
    (site / "tools" / "reports").mkdir(parents=True, exist_ok=True)
    (site / "tools" / "reports" / f"{T}-ingest-report.md").write_text("\n".join(r) + "\n", encoding="utf-8")
    print("\n".join(r))

if __name__ == "__main__":
    main()
