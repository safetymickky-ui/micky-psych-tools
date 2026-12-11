#!/usr/bin/env python3
"""Build every lab of a series into one self-contained HTML file per part.

    python3 build_labs.py SERIES_DIR [p01 p02 ...]

SERIES_DIR holds:
  parts/pNN.js   one part each; starts with /*META {json}*/ (slug, title, h1, aria, search)
                 and defines `const LAB = {...}` (see references/lab-series.md)
  kit.js         optional: the series' own names, model numbers and shared views
  links.json     optional: {"p01": {"title": "...", "url": "...", "label": "..."}} — the
                 next-part link shown on each part's last step (set_link.py fills urls)
Output: SERIES_DIR/out/<slug>.html. Inlined in order: helpers.js, kit.js, the part,
the next link, engine.js — all inside one IIFE, so nothing leaks to window but __lab.
"""
import html as H
import json
import pathlib
import re
import sys

ASSETS = pathlib.Path(__file__).resolve().parent.parent / "assets" / "labs"

TPL = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="claude:search" content="{search}">
<style>
{css}
</style>
</head>
<body>
<div class="wrap">
  <header><h1>{h1}</h1><span id="count"></span></header>
  <div class="phases" id="phases" aria-hidden="true"></div>
  <svg id="view" class="view" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid meet" role="img" aria-label="{aria}"></svg>
  <section id="status" aria-live="polite"></section>
</div>
<div id="pop" role="status" hidden></div>
<nav class="bar"><div><button id="prev">Back</button><button id="next"></button></div></nav>
<script>
(() => {{
"use strict";
{helpers}
{kit}
{page}
{nextline}
{engine}
}})();
</script>
</body>
</html>
"""


def build(series: pathlib.Path, slug: str) -> pathlib.Path:
    src = (series / "parts" / f"{slug}.js").read_text()
    meta = json.loads(re.match(r"/\*META (.*?)\*/", src, re.S).group(1))
    links = json.loads((series / "links.json").read_text()) if (series / "links.json").exists() else {}
    kit = (series / "kit.js").read_text() if (series / "kit.js").exists() else ""
    nxt = links.get(meta["slug"])
    out = TPL.format(title=H.escape(meta["title"]), search=H.escape(meta["search"]),
                     css=(ASSETS / "engine.css").read_text(), h1=H.escape(meta["h1"]),
                     aria=H.escape(meta["aria"]), helpers=(ASSETS / "helpers.js").read_text(), kit=kit,
                     page=src, nextline=f"LAB.next = {json.dumps(nxt, ensure_ascii=False)};" if nxt else "",
                     engine=(ASSETS / "engine.js").read_text())
    dst = series / "out" / f"{meta['slug']}.html"
    dst.parent.mkdir(exist_ok=True)
    dst.write_text(out)
    return dst


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    series = pathlib.Path(sys.argv[1]).resolve()
    names = sys.argv[2:] or sorted(p.stem for p in (series / "parts").glob("p*.js"))
    for n in names:
        print(build(series, n))
