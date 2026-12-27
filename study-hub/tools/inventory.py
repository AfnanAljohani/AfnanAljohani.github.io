"""List a track's course files week by week (names only, nothing is copied or published) and,
optionally, extract slide/notebook text for writing the weekly summaries.

  python3 tools/inventory.py <raw_platform_dir> --track innovatics [--text-out DIR]

<raw_platform_dir>/Week N/...   one folder per week (unzipped course folders)
Writes data/<track>-files.json.
"""
import argparse, json, re
from pathlib import Path

KIND = {'.pdf': 'slides', '.pptx': 'slides', '.ppt': 'slides', '.ipynb': 'code', '.py': 'code', '.sql': 'code',
        '.csv': 'data', '.xlsx': 'data', '.tsv': 'data', '.sqlite': 'data', '.db': 'data', '.rds': 'data', '.hyper': 'data',
        '.shp': 'data', '.shx': 'data', '.prj': 'data', '.dbf': 'data', '.docx': 'doc', '.html': 'report', '.twb': 'tableau',
        '.png': 'image', '.jpg': 'image', '.jpeg': 'image', '.md': 'doc'}
SESS = re.compile(r'Session\s*(\d+\.\d+)\s*[-–—]\s*(.+)$', re.I)
SKIP = re.compile(r'__MACOSX|\.ipynb_checkpoints|\.bak$|\.DS_Store')

ap = argparse.ArgumentParser(); ap.add_argument('raw'); ap.add_argument('--track', required=True); ap.add_argument('--text-out')
a = ap.parse_args()
HERE = Path(__file__).resolve().parent.parent
out = {}
for wdir in sorted(Path(a.raw).iterdir(), key=lambda p: int(re.sub(r'\D', '', p.name) or 0)):
    if not wdir.is_dir(): continue
    n = int(re.sub(r'\D', '', wdir.name)); files, txt = [], [f'# WEEK {n}\n']
    for p in sorted(wdir.rglob('*')):
        if not p.is_file() or SKIP.search(str(p)): continue
        rel = p.relative_to(wdir); m = None
        for part in rel.parts[:-1]: m = SESS.search(part) or m
        top = rel.parts[0] if len(rel.parts) > 1 else ''
        sess = m.group(1) if m else ('labs' if 'lab' in top.lower() else 'week')
        ext = p.suffix.lower(); kind = KIND.get(ext, 'slides' if 'Understanding Bias' in p.name else 'other')
        f = {'name': p.name, 'session': sess, 'sessionTitle': re.sub(r'\s+', ' ', m.group(2)).strip() if m else '', 'kind': kind,
             'ext': ext.lstrip('.') or 'pdf', 'size': p.stat().st_size, 'folder': str(rel.parent) if str(rel.parent) != '.' else ''}
        # student team decks: "Group ..." files, or anything inside a "Team Presentations" folder (listed, never summarized)
        student = p.name.lower().startswith('group') or any('team presentation' in part.lower() for part in rel.parts[:-1])
        if f['kind'] == 'slides' and student: f['student'] = True
        if f['kind'] == 'slides' and ext in ('.pdf', ''):
            try:
                import pymupdf
                with pymupdf.open(p) as d:
                    f['pages'] = len(d)
                    f['student'] = student
                    if a.text_out and not student:
                        txt.append(f'\n## DECK: {p.name}  (session {sess}, {len(d)} pages)\n')
                        for i, pg in enumerate(d, 1):
                            t = re.sub(r'[ \t]+', ' ', pg.get_text('text')).strip()
                            if len(t) > 15: txt.append(f'[p{i}] {t}\n')
            except Exception as e:
                f['error'] = str(e)
        if ext == '.ipynb':
            try:
                nb = json.loads(p.read_text(encoding='utf-8', errors='replace')); f['cells'] = len(nb.get('cells', []))
                if a.text_out:
                    cells = [('MD: ' if c.get('cell_type') == 'markdown' else 'CODE: ') + ''.join(c.get('source', []))[:600] for c in nb.get('cells', []) if ''.join(c.get('source', [])).strip()]
                    txt.append(f'\n## NOTEBOOK: {rel}  (session {sess})\n' + '\n'.join(cells)[:5000] + '\n')
            except Exception as e:
                f['error'] = str(e)
        files.append(f)
    out[n] = files
    if a.text_out:
        Path(a.text_out).mkdir(parents=True, exist_ok=True)
        (Path(a.text_out) / f'week-{n:02d}.md').write_text(''.join(txt), encoding='utf-8')
p = HERE / 'data' / f'{a.track}-files.json'
p.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(p.name, {k: len(v) for k, v in out.items()})
