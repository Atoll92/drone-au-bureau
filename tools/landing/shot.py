import asyncio, pathlib, mimetypes, sys
from playwright.async_api import async_playwright
ROOT = pathlib.Path('/home/claude/landing')
async def handler(route):
    url = route.request.url
    if url.startswith('http://site.test/'):
        p = ROOT / (url.split('site.test/')[1].split('?')[0].split('#')[0] or 'index.html')
        if p.exists(): return await route.fulfill(path=str(p), content_type=mimetypes.guess_type(str(p))[0] or 'application/octet-stream')
        print('MISSING', url); return await route.fulfill(status=404, body='')
    return await route.abort()
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for name, w, h in (('desk', 1440, 900), ('mob', 390, 844)):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1); page = await ctx.new_page(); logs = []
            page.on('console', lambda m: logs.append(m.text) if m.type in ('error', 'warning') else None); page.on('pageerror', lambda e: logs.append(str(e)))
            await page.route('**/*', handler); await page.goto('http://site.test/index.html' + (sys.argv[1] if len(sys.argv) > 1 else '')); await page.wait_for_timeout(2500)
            await page.evaluate("document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; })"); await page.wait_for_timeout(1200)
            await page.screenshot(path=f'/home/claude/landing/shot-{name}-top.png'); await page.screenshot(path=f'/home/claude/landing/shot-{name}-full.png', full_page=True)
            await page.fill('#rue-q', 'parad'); await page.wait_for_timeout(900); await page.locator('#rue').scroll_into_view_if_needed(); await page.screenshot(path=f'/home/claude/landing/shot-{name}-rue.png'); print('  results', await page.evaluate("[...document.querySelectorAll('#rue-res a')].map((a) => a.textContent + ' -> ' + a.getAttribute('href'))"))
            print(name, 'height', await page.evaluate('document.documentElement.scrollHeight'), 'overflow-x', await page.evaluate('document.documentElement.scrollWidth > innerWidth'), 'fonts', await page.evaluate("[document.fonts.check('900 40px \"Big Shoulders Display\"'), document.fonts.check('400 16px Barlow')]"), logs[:5]); await ctx.close()
        await b.close()
asyncio.run(main())
