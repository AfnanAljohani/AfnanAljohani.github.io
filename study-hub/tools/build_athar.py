"""Build data/athar.json for the أثر | Impact AI Community tab.

About text, links and newsletter issues live below; the daily news comes from tools/athar-news.md
(a copy of the Notion page «أخبار أثر اليومية»). Run from study-hub/:  python3 tools/build_athar.py
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MONTHS = {'يناير': 1, 'فبراير': 2, 'مارس': 3, 'أبريل': 4, 'مايو': 5, 'يونيو': 6, 'يوليو': 7,
          'أغسطس': 8, 'سبتمبر': 9, 'أكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12}
# newsletter sections, in the order the news agent files them
SECTIONS = [
    ('linkedin', 'نشرة لينكدإن', 'LinkedIn digest'),
    ('skills', 'المهارات', 'Skills'),
    ('tools', 'الأدوات', 'Tools'),
    ('info', 'المعلومات', 'Models & info'),
    ('articles', 'المقالات', 'Articles'),
    ('ads', 'الإعلانات', 'Announcements'),
    ('courses', 'الدورات والورش', 'Courses & workshops'),
]
SEC_BY_AR = {ar: k for k, ar, _ in SECTIONS}

ABOUT = {
    'name': 'أثر | Impact AI Community',
    'slogan': {'ar': 'نتعلّم · نبني · نصنع أثر', 'en': 'LEARN · BUILD · IMPACT'},
    'intro': {
        'ar': 'أثر مجتمع عربي للذكاء الاصطناعي، يجمع أهم الدورات والورش والفرص في مكان واحد، ويساعد أعضاءه يتعلّمون ويطبّقون ويتطوّرون مع بعض.',
        'en': 'Athar is an Arabic AI community that gathers the best courses, workshops and opportunities in one place, and helps its members learn, apply and grow together.'},
    'offers': [
        {'ar': 'دورات مختارة، مجانية ومدفوعة، مرتّبة حسب المستوى', 'en': 'Hand-picked courses, free and paid, sorted by level'},
        {'ar': 'ورش تطبيقية حضورية وأونلاين', 'en': 'Hands-on workshops, in person and online'},
        {'ar': 'مشاريع حقيقية تبني فيها شغلك', 'en': 'Real projects to build your portfolio'},
        {'ar': 'تحديات وهاكاثونات', 'en': 'Challenges and hackathons'},
        {'ar': 'فرص تدريب وبرامج ومنح', 'en': 'Internships, programs and scholarships'},
        {'ar': 'جلسات تعلّم جماعية', 'en': 'Group learning sessions'},
    ],
    'motto': {'ar': 'مبدأنا: اللي يتعلّم اليوم، يعلّم بكرة.', 'en': 'Our principle: whoever learns today teaches tomorrow.'},
}
LINKS = {
    'channel': 'https://t.me/AIcommunites',
    'join': 'https://forms.gle/6Uf4i9uQXL6TXCPNA',
    'contact': 'https://t.me/i2fna',
    'contactHandle': '@i2fna',
}
ISSUES = [  # newest first
    {'n': 2, 'date': '2026-12-31', 'status': 'soon',
     'note': {'ar': 'ينزل الخميس في القناة', 'en': 'Out on Thursday in the channel'}},
    {'n': 1, 'date': '2026-12-24', 'status': 'out', 'pages': 118, 'sections': 8,
     'note': {'ar': 'العدد الأول: أهم أخبار الذكاء الاصطناعي، بنسختين المختصرة والكاملة', 'en': 'First issue: the week\'s top AI news, in a short and a full edition'}},
]

LINK = re.compile(r'\[([^\]]+)\]\(([^)\s]+)\)')
TRAIL = re.compile(r'(?:\s*(?:·\s*)?\[[^\]]+\]\([^)\s]+\))+\s*$')


def parse_news(md):
    days, cur = [], None
    for line in md.splitlines():
        h = re.match(r'^##\s+(\d{1,2})\s+(\S+)\s+(\d{4})\s*$', line)
        if h:
            d, mon, y = int(h[1]), MONTHS[h[2]], int(h[3])
            cur = {'date': f'{y:04d}-{mon:02d}-{d:02d}', 'items': []}
            days.append(cur)
            continue
        b = re.match(r'^-\s+([^:]+):\s+(.+)$', line)
        if not (b and cur):
            continue
        cat = SEC_BY_AR.get(b[1].strip())
        if not cat:
            raise SystemExit(f'unknown section: {b[1]!r} in {line[:60]}')
        body = b[2]
        tail = TRAIL.search(body)
        src = [{'t': t, 'u': u} for t, u in LINK.findall(tail.group(0))] if tail else []
        text = LINK.sub(lambda m: m[1], body[:tail.start()] if tail else body).strip()
        cur['items'].append({'sec': cat, 'text': text, 'src': src})
    return days


def main():
    days = parse_news((ROOT / 'tools' / 'athar-news.md').read_text(encoding='utf-8'))
    days.sort(key=lambda d: d['date'], reverse=True)
    out = {'about': ABOUT, 'links': LINKS, 'issues': ISSUES,
           'sections': [{'k': k, 'ar': ar, 'en': en} for k, ar, en in SECTIONS], 'news': days}
    (ROOT / 'data' / 'athar.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
    n = sum(len(d['items']) for d in days)
    print(f'athar.json: {len(days)} days, {n} news items, {len(ISSUES)} issues')


if __name__ == '__main__':
    main()
