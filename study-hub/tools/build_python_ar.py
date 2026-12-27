"""Build the «بايثون بالعربي» track from InnovatiCS Week 2 notebooks (English lessons, Arabic code comments).

Input : python-ar/notebooks/*.ipynb (published unchanged, for download)
Output: data/python-ar.json (lesson index) and data/python-ar/<n>.json (rendered cells per lesson)
Run from study-hub/:  python3 tools/build_python_ar.py
"""
import json, re
from pathlib import Path
import markdown

ROOT = Path(__file__).resolve().parent.parent
NB = ROOT / 'python-ar' / 'notebooks'
OUT = ROOT / 'data' / 'python-ar'
MD = markdown.Markdown(extensions=['tables', 'fenced_code', 'sane_lists'])

# minimal clean-up of notebook HTML before it is shown on the site
BAD_TAG = re.compile(r'<\s*(script|iframe|object|embed|form|style)\b[^>]*>.*?<\s*/\s*\1\s*>|<\s*(script|iframe|object|embed|form|link|meta)\b[^>]*/?>', re.I | re.S)
ON_ATTR = re.compile(r'\s+on[a-z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)', re.I)
JS_URL = re.compile(r'(href|src)\s*=\s*(["\'])\s*javascript:[^"\']*\2', re.I)


def clean(html):
    html = BAD_TAG.sub('', html)
    html = ON_ATTR.sub('', html)
    html = JS_URL.sub(r'\1="#"', html)
    # images from the web load lazily; links open in a new tab
    html = re.sub(r'<img\b(?![^>]*\bloading=)', '<img loading="lazy"', html, flags=re.I)
    html = re.sub(r'<a\b(?![^>]*\btarget=)([^>]*\bhref=["\']https?:)', r'<a target="_blank" rel="noopener"\1', html, flags=re.I)
    return html


def src(cell):
    s = cell.get('source', '')
    return ''.join(s) if isinstance(s, list) else s


def num(path):
    m = re.match(r'(\d+)\.(\d+)_', path.name)
    return (int(m[1]), int(m[2]))


def lesson(path):
    nb = json.loads(path.read_text(encoding='utf-8'))
    cells = nb['cells']
    head = next((src(c) for c in cells if 'Week 2 •' in src(c)), '')
    t = re.search(r'Week 2 • ([\d.]+) ([^\n<]+)', head)
    ar = re.search(r'<span dir="rtl" lang="ar">([^<]+)</span>', head)
    n = t[1] if t else '.'.join(map(str, num(path)))
    obj = ''
    journey = []
    for c in cells:
        s = src(c)
        if not obj and 'Learning objectives' in s:
            m = re.search(r'<div dir="rtl"[^>]*>([^<]+)</div>', s)
            obj = m[1].strip() if m else ''
        if not journey and '| Part | Learning journey |' in s:
            journey = [r.split('|')[2].strip() for r in s.splitlines()[2:] if r.count('|') >= 3]
    out_cells = []
    for c in cells:
        s = src(c)
        if not s.strip():
            continue
        if c['cell_type'] == 'code':
            out_cells.append({'t': 'c', 's': s.rstrip('\n'), 'in': 'input(' in s})
        else:
            MD.reset()
            out_cells.append({'t': 'm', 'h': clean(MD.convert(s))})
    meta = {
        'n': n, 'id': n, 'file': path.name, 'size': path.stat().st_size,
        'title': {'en': (t[2].strip() if t else path.stem), 'ar': (ar[1].strip() if ar else '')},
        'objectives': obj, 'journey': journey,
        'cells': len(out_cells), 'code': sum(c['t'] == 'c' for c in out_cells),
        'inputs': sum(1 for c in out_cells if c.get('in')),
    }
    return meta, out_cells


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    files = sorted(NB.glob('*.ipynb'), key=num)
    index = []
    for p in files:
        meta, cells = lesson(p)
        (OUT / f"{meta['id']}.json").write_text(json.dumps({'id': meta['id'], 'cells': cells}, ensure_ascii=False), encoding='utf-8')
        index.append(meta)
        print(f"{meta['id']:>5}  {meta['title']['en']:<38} {meta['title']['ar']:<28} cells={meta['cells']:<4} code={meta['code']}")
    data = {
        'id': 'python-ar',
        'name': {'ar': 'بايثون بالعربي', 'en': 'Python in Arabic'},
        'source': 'InnovatiCS AI | Educational Material · Week 2 · Python Programming',
        'lessons': index,
    }
    (ROOT / 'data' / 'python-ar.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{len(index)} lessons')


if __name__ == '__main__':
    main()
