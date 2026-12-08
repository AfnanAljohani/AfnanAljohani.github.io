#!/usr/bin/env python3
"""يجمع الموقع في ملف واحد dist/index.html (الخطوط والصور والسكربتات داخل الملف)
التشغيل:  python3 build.py
النسخة المجمعة تنفتح بدبل كليك، وتنرفع على أي استضافة كملف واحد."""
import base64, re, pathlib
ROOT = pathlib.Path(__file__).parent
MIME = {'.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon'}

def data_uri(path):
    p = (ROOT / path).resolve()
    return f"data:{MIME[p.suffix.lower()]};base64," + base64.b64encode(p.read_bytes()).decode()

html = (ROOT / 'index.html').read_text(encoding='utf-8')
css = (ROOT / 'css/style.css').read_text(encoding='utf-8')
css = re.sub(r'url\(\.\./([^)]+)\)', lambda m: f'url({data_uri(m.group(1))})', css)
html = html.replace('<link rel="stylesheet" href="css/style.css">', f'<style>\n{css}\n</style>')
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (ROOT / m.group(1)).read_text(encoding='utf-8') + '\n</script>', html)
# صور ملفات المشروع (assets/...) داخل html و js
html = re.sub(r'(?<=["(])(assets/[^"\')]+\.(?:svg|png|jpe?g|webp|ico))(?=["\')])', lambda m: data_uri(m.group(1)) if (ROOT / m.group(1)).exists() else m.group(1), html)
out = ROOT / 'dist'; out.mkdir(exist_ok=True)
(out / 'index.html').write_text(html, encoding='utf-8')
print('dist/index.html', round(len(html.encode()) / 1024), 'KB')
