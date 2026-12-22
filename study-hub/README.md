# AI Study Hub · منصة أفنان للمذاكرة

Live: https://afnanaljohani.github.io/study-hub/

Two tracks, **AI KAUST** and **AI InnovatiCS**, in the same design as [`../kaust-exam`](../kaust-exam/):
overview, Dr. Ihsan (InnovatiCS), weeks/topics (summary · slides · code · concept map · announcements),
mind maps, practice with translation, one-minute drill, exam simulator, library, and a chatbot
that answers only from the course files.

Plain HTML/CSS/JS, no build step: `index.html`, `style.css`, `app.js`, data in `data/*.json`.

## Add InnovatiCS files (or a new week)

1. Export the course Telegram channel from Telegram Desktop → ⋮ → Export chat history → Files, format **JSON**.
2. Put the files in a folder outside the repo:
   ```
   raw/innovatics/telegram/   result.json + files/
   raw/innovatics/platform/   slides (.pdf/.pptx) + Python (.py/.ipynb), e.g. "Week 3/…"
   ```
3. From this folder:
   ```bash
   python3 tools/ingest.py ../../raw/innovatics . --track innovatics --start YYYY-MM-DD   # course start date
   # write gen/innovatics/week-XX.json (summary + concept map) for each new week, then:
   python3 tools/build_track.py innovatics --name "AI InnovatiCS"
   ```
   Check `tools/reports/innovatics-ingest-report.md` (files per week, Dr. Ihsan's items, duplicates, unsorted).
   Remove `--demo` once real files replace the demo weeks.
4. Dr. Ihsan's items are tagged automatically when the Telegram author/caption or file name has
   "Ihsan" / "إحسان". To tag more files by name, add `data/instructors.json`:
   `{"innovatics": {"ihsan": ["file name.pdf"]}}`.

## AI KAUST

`node tools/import_kaust.js` re-imports the question bank, mind maps, summaries, drill and library
from `../kaust-exam/index.html`. Saved mistakes use the same key (`kq_mis`), so they carry over.

## Chatbot

The page searches the files in the browser, then asks `/api/study-chat` (Vercel, repo root `api/`).
Set `ANTHROPIC_API_KEY` in the Vercel project's Environment Variables to turn on full AI answers.
Without it, the chat still shows the matching passages with links to the source slide.

Design by Afnan Aljohani — AI & Data Science Engineer · A personal study initiative, not affiliated with KAUST or InnovatiCS.
