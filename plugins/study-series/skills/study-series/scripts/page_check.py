#!/usr/bin/env python3
"""Study-page checks at 360 and 390 px: display formulas wider than the column, NaN /
Infinity / undefined on the page, controls under 40 px, sideways scroll.

    python3 page_check.py path/to/index.html [path/to/node_modules/katex/dist]
KaTeX CSS and fonts are served from the local npm copy (the sandbox blocks the CDN).
"""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
PAGE=pathlib.Path(sys.argv[1]).resolve(); KD=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else PAGE.parent/'node_modules/katex/dist')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w in (360,390):
            pg=await (await b.new_context(viewport={'width':w,'height':800})).new_page()
            async def route(r):
                u=r.request.url
                if u.endswith('katex.min.css'): await r.fulfill(path=str(KD/'katex.min.css'),content_type='text/css')
                elif '/fonts/KaTeX' in u: await r.fulfill(path=str(KD/'fonts'/u.split('/')[-1]))
                elif u.startswith('file://'): await r.continue_()
                else: await r.abort()
            await pg.route('**/*',route)
            await pg.goto(f'file://{PAGE}'); await pg.wait_for_timeout(600)
            res=await pg.evaluate('''()=>{
              const o=[];document.querySelectorAll('.katex-display').forEach(e=>{if(e.scrollWidth>e.clientWidth+1)o.push(e.textContent.slice(0,50)+' | '+e.scrollWidth+'>'+e.clientWidth)});
              const t=[...document.body.innerText.matchAll(/NaN|Infinity|undefined/g)].length;
              const small=[...document.querySelectorAll('button,input')].filter(e=>{const r=e.getBoundingClientRect();return r.height<40}).map(e=>e.id||e.textContent);
              return {over:o,bad:t,small,sw:document.documentElement.scrollWidth}}''')
            print(w,res)
        await b.close()
asyncio.run(main())
