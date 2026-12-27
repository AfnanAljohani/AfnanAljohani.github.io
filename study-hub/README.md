# AI Study Hub · منصة أفنان للمذاكرة

Live: https://afnanaljohani.github.io/study-hub/

Two tracks, **AI KAUST** and **AI InnovatiCS**, in the same design as [`../kaust-exam`](../kaust-exam/):
overview, Dr. Ihsan (InnovatiCS), weeks/topics (summary · slides · code · concept map · announcements),
mind maps, practice with translation, one-minute drill, exam simulator, library, and a chatbot
that answers only from the course files.

Plain HTML/CSS/JS, no build step: `index.html`, `style.css`, `app.js`, data in `data/*.json`.

## AI InnovatiCS (Build AI) — weeks 1–10, 12–15, 17 and 28

The course files are **not published** (they belong to InnovatiCS). The site shows study notes written
from them: each week has a summary, its sessions (date + instructor from the program plan), key concepts,
common mistakes, a concept map, MCQs with Arabic translation, a one-minute drill, and a list of the
week's original files by session (names only).

To add a new week:
1. Unzip the week into `raw/innovatics/platform/Week N/` (outside the repo).
2. `python3 tools/inventory.py ../../raw/innovatics/platform --track innovatics --text-out ../../work/text`
   lists every file (→ `data/innovatics-files.json`) and extracts the slide text for writing notes.
3. Write `gen/innovatics/week-NN.json` from that text (same shape as the other weeks).
4. `python3 tools/build_innovatics.py` → `data/innovatics.json`.

Dr. Ihsan's sessions are found from the program plan (instructor "Prof. Ihsan Hawke"). A week whose notes give
`"who"` on its sessions overrides the plan: week 28 holds Dr. Ihsan's 9 RAG notebooks (embeddings, Chroma,
chunking, metadata filters, the RAG pipeline, OpenAI embeddings, agentic RAG with PydanticAI, pgvector).
Optional keys in a week file: `ihsanTopic`, `ihsanEmphasis` (his repeated advice), `extrasTitle`, and `hw`
(homework) on each session.

Week 28 is the one exception to "not published": at Afnan's request its files are downloadable from
`ihsan/week-28/` (notebooks, handbook, images, local_utils, and a runnable zip in the course's folder layout),
and the week page shows the five notebook figures with a bilingual explanation each (`downloads` and
`figures` in `gen/innovatics/week-28.json`; web-sized copies in `ihsan/week-28/img/`).

## Smart calendar

`#calendar` shows the program plan day by day (sessions, instructors, holidays, exams), and days in
weeks with notes link to their session notes. The data comes from the AI Club smart screen
(`AfnanAljohani/Afnan`, branch `gh-pages`, `ai-club-screen/index.html`):
`python3 tools/import_calendar.py path/to/ai-club-screen/index.html` → `data/calendar.json`.

## AI KAUST

`node tools/import_kaust.js` re-imports the question bank, mind maps, summaries, drill and library
from `../kaust-exam/index.html`. Saved mistakes use the same key (`kq_mis`), so they carry over.

## Chatbot

The page searches the files in the browser, then asks `/api/study-chat` (Vercel, repo root `api/`).
Set `ANTHROPIC_API_KEY` in the Vercel project's Environment Variables to turn on full AI answers.
Without it, the chat still shows the matching passages with links to their week and session.

Design by Afnan Aljohani — AI & Data Science Engineer · A personal study initiative, not affiliated with KAUST or InnovatiCS.

## Interviews tab (`#interviews`)

`interviews/ace-the-interview.html` is Dr. Mo Medwani's "Ace the AI & Data Science Interview"
(© 2026 InnovatiCS AI), published unchanged with his credit. The tab shows what is inside, how to start,
a full-page link and an embedded copy. To update it, replace the file with the new version as is.

## Athar tab (`#athar`): أثر | Impact AI Community

Data: `data/athar.json`, built by `python3 tools/build_athar.py`.
- About text, links (Telegram channel, join form, contact) and newsletter issues are at the top of the script.
- Daily news: copy the new days from the Notion page «أخبار أثر اليومية» into `tools/athar-news.md`
  (one `## <day> <month> <year>` block per day, one `- <section>: <text> [source](url)` line per item), then rerun the script.

## بايثون بالعربي track (`#python-ar`)

`python-ar/notebooks/` holds the InnovatiCS Week 2 notebooks 2.0–2.10 (English lessons, Arabic code comments),
published unchanged for download. `python3 tools/build_python_ar.py` renders them into `data/python-ar.json`
(lesson index) and `data/python-ar/<n>.json` (cells), which the lesson pages read. To add or replace a lesson,
drop the notebook in `python-ar/notebooks/` and rerun the script.

The track also has an interactive lab (`#python-ar-lab`): `python-ar/InnovatiCS_Week_2_Python_Arabic_Interactive.html`
(InnovatiCS AI • EWA), published unchanged and embedded on the track page with full-page, full-screen and download buttons.


## Session pages, week circles, trainees (Dec 2026)

- Every InnovatiCS session has its own page: `#innovatics-week-N-sX.Y` (summary, key points, homework,
  an HTML mind map built from the session's concepts, week-map nodes, points and mistakes, explained
  figures, concepts, code, mistakes, quiz and files). Session cards elsewhere are short and link there.
- Weeks are shown as 40 circles from the program plan (`data/calendar.json`): coloured = has notes,
  faded = not in yet, outlined = the current week. The Dr. Ihsan section has the same circles with only
  his weeks (5, 7, 28) coloured.
- Dr. Ihsan's files are downloadable: `ihsan/week-05/` (session 5.3), `ihsan/week-07/` (session 7.4,
  plus the 8 notebook plots explained in `img/`) and `ihsan/week-28/`, with a zip per session.
  Download keys in a week file can be `"session/name"` so a shared file name only links in its session.
- `#trainees` lists trainee summaries and websites from `data/trainees.json` (empty until they are sent).
