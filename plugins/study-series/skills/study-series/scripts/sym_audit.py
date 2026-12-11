#!/usr/bin/env python3
"""Every letter in every formula must open a meaning when tapped, and every dotted term must
have a glossary entry. Walks every step; prints "<file> []" when nothing is missing.

    python3 sym_audit.py out/p01.html [...]
Needs window.__lab.gloss (engine.js exposes it).
"""
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
async def main(files):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for f in files:
            pg = await (await b.new_context(viewport={'width':390,'height':700}, reduced_motion='reduce')).new_page()
            await pg.goto('file://' + str(pathlib.Path(f).resolve())); await pg.wait_for_timeout(150)
            n = await pg.evaluate('window.__lab.steps'); miss=set()
            for k in range(n):
                r = await pg.evaluate('''() => { const out=[]; const G=new Set(window.__lab.gloss); document.querySelectorAll('#status math mi').forEach(e=>{ const t=e.closest('[data-term]'); const txt=e.textContent.trim(); if(!txt) return; if(!t) out.push(txt); else if(!G.has(t.dataset.term)) out.push(txt+'->'+t.dataset.term); }); document.querySelectorAll('#status .term').forEach(b=>{ if(!G.has(b.dataset.term)) out.push('TERM '+b.dataset.term); }); return out; }''')
                for x in r: miss.add(x)
                if k < n-1: await pg.click('#next'); await pg.wait_for_timeout(30)
            print(pathlib.Path(f).name, sorted(miss))
        await b.close()
asyncio.run(main(sys.argv[1:]))
