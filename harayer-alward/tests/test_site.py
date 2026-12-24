#!/usr/bin/env python3
"""اختبارات موقع حراير الورد
التشغيل من مجلد الموقع:  pip install playwright && playwright install chromium && python3 tests/test_site.py"""
import datetime, functools, http.server, pathlib, re, threading, urllib.parse
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/index.html'
SIZES = [(360, 740), (390, 844), (1280, 800)]
VIEWS = ['home', 'shop', 'shop/occ-love', 'shop/for-mom', 'shop/col-fuchsia', 'bouquet-mudhila', 'custom', 'sections', 'dabsh', 'cart', 'finder', 'favorites', 'search', 'reminder', 'faq', 'start']
fails = []
def ok(c, name):
    if not c: fails.append(name)
    print('✓' if c else '✗', name)
def page(b, w, h, **k):
    c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 700, has_touch=w < 700, **k); g = c.new_page(); g.errs = []
    g.on('pageerror', lambda e: g.errs.append(str(e)))
    g.add_init_script("window.__open=[];window.open=u=>{__open.push(u);return {}}")
    return g
def go(g, v): g.goto(BASE + '#' + v); g.wait_for_timeout(350)
def fill(g, p):
    d = (datetime.date.today() + datetime.timedelta(days=3)).isoformat()
    g.fill(f'#{p}Name', 'سارة'); g.fill(f'#{p}Dist', 'أبحر الشمالية'); g.fill(f'#{p}Date', d); g.fill(f'#{p}Time', '17:30')
DRAWN = '.house,.gbox,.silk,.bloom,svg.art,.cup-art,.finder-art'
VIS = "s=>[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width>1).length"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for w, h in SIZES:
        g = page(b, w, h)
        for v in VIEWS:
            go(g, v)
            ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth') and g.locator('section[data-view].on').count() == 1, f'{w}: {v} يفتح بدون تمرير أفقي')
            ok(g.evaluate(VIS, DRAWN) == 0, f'{w}: {v} بدون رسومات')
        ok(not g.errs, f'{w}: بدون أخطاء {g.errs[:1]}')
        # الروشان
        go(g, 'home'); g.reload(); g.wait_for_selector('.rsh.open', timeout=6000)
        ok(g.locator('.rsh-f').count() > 3, f'{w}: الروشان انفتح والورد ينزل')
        g.click('#rshToggle'); ok(g.evaluate("getComputedStyle(document.querySelector('.rsh-f')).animationPlayState") == 'paused', f'{w}: زر إيقاف الحركة')
        y = lambda s: g.evaluate('s=>document.querySelector(s).getBoundingClientRect().top+scrollY', s)
        ok(y('#bqBand') < y('#occBand') < y('#featuredBand'), f'{w}: نسّقي باقتك تحت أول شاشة')
        # البحث
        g.fill('#heroQ', 'تخرج'); g.wait_for_timeout(100); ok(g.locator('#heroSug [role=option]').count() > 0, f'{w}: اقتراحات البحث')
        g.press('#heroQ', 'ArrowDown'); g.press('#heroQ', 'Enter'); g.wait_for_timeout(200); ok('#' in g.url and not g.url.endswith('#home'), f'{w}: اختيار اقتراح بالكيبورد')
        # التنسيق: من اللون إلى رسالة الواتساب
        go(g, 'home'); g.locator('[data-bstart=burgundy]').click(); g.wait_for_timeout(250)
        for sel in (['[data-set=occasion][data-v=love]'], None, ['[data-set=size][data-v=m]', '[data-set=wrap][data-v=ivory]'], ['[data-set=budget] >> nth=1']):
            if sel is None: ok(g.locator('[data-set=palette][data-v=burgundy]').get_attribute('aria-pressed') == 'true', f'{w}: اللون محفوظ')
            for s in sel or []: g.locator(s).click()
            g.click('#bNext'); g.wait_for_timeout(80)
        fill(g, 'c'); g.click('#customForm button.btn'); g.wait_for_selector('#customSummary .summary')
        ok('عنابي فخم' in g.inner_text('#customSummary'), f'{w}: ملخص التنسيق')
        g.reload(); g.wait_for_timeout(300); ok(g.locator('.mydz li').count() == 1, f'{w}: تصاميمي محفوظة بعد التحديث')
        # الطلب
        go(g, 'bouquet-mudhila'); g.reload(); g.wait_for_timeout(300)
        if w == 390: ok(g.evaluate("document.querySelector('#bbAdd').getBoundingClientRect().bottom<document.querySelector('.tabbar').getBoundingClientRect().top"), '390: زر السلة ظاهر في أول شاشة')
        g.click('#orderForm button.btn'); ok(g.locator('#orderForm [aria-invalid=true]').count() >= 3 and g.evaluate("[...document.querySelectorAll('#orderForm [aria-invalid]')].every(x=>document.getElementById(x.getAttribute('aria-describedby'))?.textContent)"), f'{w}: أخطاء النموذج مربوطة')
        g.click('.buybox [data-q="1"]'); fill(g, 'o'); g.check('#oAddPick'); g.click('#orderForm button.btn'); g.wait_for_selector('#orderSummary .summary')
        ok(g.locator('#orderForm [aria-invalid]').count() == 0, f'{w}: الأخطاء تختفي')
        msg = g.evaluate("document.querySelector('#orderSummary pre').textContent")
        ok(all(x in msg for x in ('HR-001', 'الكمية: 2', '5:30', 'تغريسة', 'أبحر الشمالية')), f'{w}: رسالة الواتساب كاملة')
        ok('wa.me/966' in g.content(), f'{w}: رابط واتساب')
        # سلة ومفضلة
        go(g, 'shop'); g.locator('#shopGrid [data-add=ghala]').click(); g.locator('#shopGrid [data-fav=hams]').click(); go(g, 'cart')
        ok(g.locator('.cart-list li').count() == 1, f'{w}: السلة'); go(g, 'favorites'); ok(g.locator('#favBox .card').count() == 1, f'{w}: المفضلة')
        go(g, 'shop/for-mom'); ok(g.locator('#fForChip .chip').is_visible(), f'{w}: فلتر الشخص')
        ok(g.locator('#shopGrid .ask').first.get_attribute('href').startswith('https://wa.me/'), f'{w}: اسألي عن السعر')
        if w == 1280:
            ok(g.evaluate("document.querySelector('.top').offsetHeight") < 130, '1280: الهيدر سطر واحد والسلة فيها باقة')
            go(g, 'home'); g.locator('#catRail').scroll_into_view_if_needed(); r = g.locator('.rail-box:has(#catRail) .next')
            if r.is_visible(): r.click(); g.wait_for_timeout(700); ok(g.evaluate("Math.abs(document.querySelector('#catRail').scrollLeft)>50"), '1280: أسهم الشريط')
        ok(not g.errs, f'{w}: بدون أخطاء بعد التجربة {g.errs[:1]}'); g.context.close()
    # كل الإعدادات فاضية: بدون رسومات ولا أقسام فاضية
    g = page(b, 390, 844); cfg = (ROOT / 'config.js').read_text(encoding='utf-8')
    cfg = re.sub(r'((?:HERO|ROSHAN|SECTIONS|GIFT|BUILDER|WORKSHOP|S2)_VIDEO(?:_WIDE)?): "[^"]*"', r'\1: ""', cfg).replace('HERO_ROSHAN: true', 'HERO_ROSHAN: false')
    g.route('**/config.js', lambda r: r.fulfill(body=cfg, content_type='text/javascript'))
    for v in ('home', 'custom', 'sections'):
        go(g, v); ok(g.evaluate(VIS, DRAWN) == 0 and not g.errs, f'إعدادات فاضية: {v} بدون رسومات أو أخطاء')
        ok(g.evaluate("[...document.querySelectorAll('section.on .band,section.on .sc')].filter(e=>e.offsetHeight&&!e.innerText.trim()).length") == 0, f'إعدادات فاضية: {v} بدون قسم فاضي')
    g.context.close()
    # تقليل الحركة
    g = page(b, 390, 844, reduced_motion='reduce'); go(g, 'home'); g.wait_for_timeout(500)
    ok(g.locator('.rsh.open').count() == 1 and g.locator('.rsh-f').count() == 0 and g.evaluate("[...document.querySelectorAll('video')].every(v=>v.paused)"), 'تقليل الحركة: صورة ثابتة والفيديوهات واقفة')
    b.close()
print('\nنجحت كل الاختبارات' if not fails else f'\nفشل {len(fails)}: {fails}'); raise SystemExit(bool(fails))
