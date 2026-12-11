#!/usr/bin/env python3
"""Checks concept-lab's verify.mjs does not make, run at 375 px (a small phone):
a formula wider than its box, a card under the bottom bar, a page taller than the screen.
Walks every step with every calculation line revealed.

    python3 check_cards.py out/p01.html [out/p02.html ...]      # prints "<file> OK" or the issues
"""
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
async def main(files):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for f in files:
            pg = await (await b.new_context(viewport={'width':375,'height':700}, reduced_motion='reduce')).new_page()
            await pg.goto('file://' + str(pathlib.Path(f).resolve())); await pg.wait_for_timeout(200)
            n = await pg.evaluate('window.__lab.steps'); issues=[]
            for k in range(n):
                for _ in range(6):
                    if not await pg.query_selector('#reveal'): break
                    await pg.click('#reveal')
                r = await pg.evaluate('''() => {
                  const out=[]; const card=document.querySelector('#status');
                  document.querySelectorAll('#status math').forEach(m=>{const box=m.parentElement.getBoundingClientRect(); let right=0; m.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect(); if(r.width) right=Math.max(right,r.right);}); if(right>box.right-2) out.push('math too wide: '+Math.round(right-box.left)+' > '+Math.round(box.width));});
                  const cr=card.getBoundingClientRect(), bar=document.querySelector('.bar').getBoundingClientRect();
                  if(cr.bottom>bar.top+28) out.push('card bottom '+Math.round(cr.bottom)+' under bar top '+Math.round(bar.top));
                  if(document.documentElement.scrollHeight>innerHeight+1) out.push('page taller: '+document.documentElement.scrollHeight);
                  return out;}''')
                for i in r: issues.append(f'step {k+1}: {i}')
                if k < n-1: await pg.click('#next'); await pg.wait_for_timeout(60)
            print(pathlib.Path(f).name, 'OK' if not issues else issues)
        await b.close()
asyncio.run(main(sys.argv[1:]))
