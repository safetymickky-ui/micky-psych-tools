#!/usr/bin/env python3
"""Screenshot a long study page top to bottom, one screen at a time, into shots/ next to it.

    python3 page_shots.py path/to/index.html 390 800 phone light
    python3 page_shots.py path/to/index.html 1280 900 desk dark
Then join them with contact_sheet.py-style sheets or read them one by one.
"""
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
PAGE=pathlib.Path(sys.argv[1]).resolve(); KD=PAGE.parent/'node_modules/katex/dist'
async def main(width, height, prefix, theme=None):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':width,'height':height}, device_scale_factor=2, color_scheme=theme or 'light')
        page = await ctx.new_page()
        errs=[]
        page.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        page.on('pageerror', lambda e: errs.append(str(e)))
        async def route(r):
            u=r.request.url
            if u.endswith('katex.min.css'): await r.fulfill(path=str(KD/'katex.min.css'), content_type='text/css')
            elif '/fonts/KaTeX' in u: await r.fulfill(path=str(KD/'fonts'/u.split('/')[-1]), content_type='font/woff2')
            elif u.startswith('file://'): await r.continue_()
            else: await r.abort()
        await page.route('**/*', route)
        await page.goto(f'file://{PAGE}'); await page.wait_for_timeout(800)
        H = await page.evaluate('document.documentElement.scrollHeight')
        W = await page.evaluate('document.documentElement.scrollWidth')
        print(prefix, 'height', H, 'scrollWidth', W, 'errors', errs)
        n=0; y=0
        while y < H:
            await page.evaluate(f'window.scrollTo(0,{y})'); await page.wait_for_timeout(120)
            OUT.mkdir(exist_ok=True); await page.screenshot(path=str(OUT/f'{prefix}_{n:02d}.png')); n+=1; y+=height-60
        await b.close()
w,h,pre=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; th=sys.argv[5] if len(sys.argv)>5 else None
OUT=PAGE.parent/'shots'
asyncio.run(main(w,h,pre,th))
