#!/usr/bin/env python3
"""Page shell and SVG charts shared by vi-stock-trends and stock-reversal-chart.

Everything is drawn as plain SVG text, so a chart can be recoloured in any editor.
This file is the same in both plugins; change both together (a test compares them).
Standard library only, no network.
"""
import datetime as dt
import html
import json
import re

THAI_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."]
W = 360  # every chart is drawn 360 units wide, the width of a phone


ADVICE = re.compile(r"(ควร|น่า|แนะนำให้|รีบ|ต้อง)\s*(เข้า)?(ซื้อ|ขาย|ถือ|สะสม|ช้อน|เก็บ)|(strong|should|time to)\s+(buy|sell)|\b(buy|sell) (now|rating)", re.I)


def no_advice(texts):
    """Refuse a text that tells the reader to trade. The page states facts and trade-offs."""
    hit = ADVICE.search(json.dumps(texts, ensure_ascii=False))
    if hit:
        raise ValueError(f"the text gives advice to trade: {hit.group(0)!r}; state the trade-off instead")


def esc(x):
    return html.escape(str(x), quote=True)


def thai_date(d):
    return f"{d.day} {THAI_MONTHS[d.month - 1]} {d.year}"


def iso_thai(s):
    """'2026-12-31' -> '31 ธ.ค. 2026'; anything else stays as it is."""
    try:
        return thai_date(dt.date.fromisoformat(str(s)[:10]))
    except ValueError:
        return str(s)


def fmt(v, digits=2):
    """1234.5 -> 1,234.50; small prices keep more digits."""
    if v is None:
        return "ไม่มีข้อมูล"
    if digits == 2 and abs(v) < 1 and v != 0:
        digits = 3
    return f"{v:,.{digits}f}"


def scale_for(values):
    """Pick one unit for a row of money figures: (divisor, Thai unit name)."""
    top = max((abs(v) for v in values if v is not None), default=0)
    for div, name in ((1e12, "ล้านล้าน"), (1e9, "พันล้าน"), (1e6, "ล้าน")):
        if top >= div:
            return div, name + " "
    return 1.0, ""


def compact(v, div=1.0):
    if v is None:
        return "ไม่มี"
    v = v / div
    a = abs(v)
    return f"{v:,.0f}" if a >= 100 else f"{v:,.1f}" if a >= 10 else f"{v:,.2f}"


def _svg(h, body, label, cls=""):
    return (f'<svg class="chart {cls}" viewBox="0 0 {W} {h}" role="img" aria-label="{esc(label)}" '
            f'xmlns="http://www.w3.org/2000/svg">{body}</svg>')


def bars(years, series, label, show=None, h=200, highlight=None):
    """Grouped bars. series = [(name, css class, [values or None])]; show formats a value.

    A missing year keeps its place and says so; it is never drawn as zero.
    """
    show = show or compact
    vals = [v for _, _, s in series for v in s if v is not None]
    if not vals:
        return ""
    hi, lo = max(vals + [0]), min(vals + [0])
    top, bottom = 26, h - 24
    legend = len(series) > 1
    if legend:
        top += 18
    span = (hi - lo) or 1
    neg_room = 14 if lo < 0 else 0
    y = lambda v: top + (hi - v) / span * (bottom - neg_room - top)
    slot = (W - 8) / len(years)
    width = min(slot * 0.74, 52 * len(series)) / len(series)
    out = []
    if legend:
        x = 4
        for name, cls, _ in series:
            out.append(f'<rect class="{cls}" x="{x}" y="4" width="11" height="11" rx="2"/>'
                       f'<text class="t2" x="{x + 16}" y="14">{esc(name)}</text>')
            x += 28 + 7.4 * len(re.sub(r"[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]", "", name))
    every = len(years) * len(series) <= 10
    out.append(f'<line class="base" x1="4" x2="{W - 4}" y1="{y(0):.1f}" y2="{y(0):.1f}"/>')
    for i, yr in enumerate(years):
        cx = 4 + slot * (i + 0.5)
        out.append(f'<text class="t2" x="{cx:.1f}" y="{h - 6}" text-anchor="middle">{esc(yr)}</text>')
        for j, (_, cls, s) in enumerate(series):
            x = cx - width * len(series) / 2 + j * width
            v = s[i]
            if v is None:
                out.append(f'<text class="t3" x="{x + width / 2:.1f}" y="{y(0) - 5:.1f}" text-anchor="middle">ไม่มี</text>')
                continue
            a, b = sorted((y(v), y(0)))
            c = "neg" if v < 0 and len(series) == 1 else cls
            if highlight is not None and i == highlight:
                c = "hot"
            out.append(f'<rect class="{c}" x="{x + 1:.1f}" y="{a:.1f}" width="{width - 2:.1f}" height="{max(b - a, 1):.1f}" rx="3"/>')
            finite = [q for q in s if q is not None]
            if every or i in (0, len(years) - 1) or v in (max(finite), min(finite)):
                ty = b + 13 if v < 0 else a - 5
                size = "t1" if len(series) == 1 and every and width > 26 else "t1 small"
                out.append(f'<text class="{size}" x="{x + width / 2:.1f}" y="{ty:.1f}" text-anchor="middle">{esc(show(v))}</text>')
    return _svg(h, "".join(out), label)


def lines(xs, series, label, show, h=200, zero=False):
    """A few yearly lines, each named at its right end. None leaves a gap."""
    vals = [v for _, _, s in series for v in s if v is not None]
    if not vals:
        return ""
    used = [i for i in range(len(xs)) if any(s[i] is not None for _, _, s in series)]
    xs, series = xs[used[0]:used[-1] + 1], [(n, c, s[used[0]:used[-1] + 1]) for n, c, s in series]
    hi, lo = max(vals), min(vals)
    if zero:
        lo, hi = min(lo, 0), max(hi, 0)
    pad = max((hi - lo) * 0.08, (abs(hi) * 0.25 - (hi - lo)) / 2) or 1  # a small move must look small
    hi, lo = hi + pad, lo - pad
    top, bottom, left, right = 18, h - 24, 24, W - 92
    y = lambda v: top + (hi - v) / (hi - lo) * (bottom - top)
    x = lambda i: left + (right - left) * (i / (len(xs) - 1) if len(xs) > 1 else 0.5)
    out = []
    if lo < 0 < hi:
        out.append(f'<line class="base" x1="{left}" x2="{right}" y1="{y(0):.1f}" y2="{y(0):.1f}"/>')
    ends, starts = [], []
    for name, cls, s in series:
        d, pen = [], False
        for i, v in enumerate(s):
            if v is None:
                pen = False
                continue
            d.append(f"{'L' if pen else 'M'}{x(i):.1f},{y(v):.1f}")
            pen = True
            out.append(f'<circle class="{cls} dot" cx="{x(i):.1f}" cy="{y(v):.1f}" r="3.5"/>')
        out.append(f'<path class="{cls} line" d="{"".join(d)}"/>')
        last = [(i, v) for i, v in enumerate(s) if v is not None][-1:]
        if last:
            i0, first = next((i, v) for i, v in enumerate(s) if v is not None)
            late = "" if last[0][0] == len(xs) - 1 else f" ({xs[last[0][0]]})"  # line stops before the last year
            ends.append([y(last[0][1]), name, cls, show(last[0][1]) + late])
            at = y(first) - 9
            if all(abs(at - q) > 14 for q in starts):  # two lines that start together get one label
                starts.append(at)
                out.append(f'<text class="t1 small" x="{x(i0):.1f}" y="{at:.1f}" text-anchor="middle">{esc(show(first))}</text>')
    ends.sort()
    for a, b in zip(ends, ends[1:]):  # keep end labels apart
        b[0] = max(b[0], a[0] + 28)
    over = ends[-1][0] - (bottom - 4) if ends else 0
    if over > 0:
        for e in ends:
            e[0] -= over
    for yy, name, cls, v in ends:
        out.append(f'<text class="t1" x="{right + 10}" y="{yy:.1f}">{esc(v)}</text>'
                   f'<text class="t2" x="{right + 10}" y="{yy + 13:.1f}">{esc(name)}</text>')
    for i, yr in enumerate(xs):
        if len(xs) <= 6 or i % 2 == (len(xs) - 1) % 2:
            out.append(f'<text class="t2" x="{x(i):.1f}" y="{h - 6}" text-anchor="middle">{esc(yr)}</text>')
    return _svg(h, "".join(out), label)


CSS = """
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#101418);--ink:light-dark(#101418,#f1f4f6);--soft:light-dark(#4d5a66,#a9b4bf);
--rule:light-dark(#d9dfe4,#2c353d);--a:light-dark(#257de0,#338ced);--b:light-dark(#f47230,#e76624);--c:light-dark(#00a383,#00a888);
--neg:light-dark(#d5393a,#eb6263);--hot:#ffd84a;--panel:light-dark(#f3f5f7,#191f25)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 "IBM Plex Sans Thai","Noto Sans Thai",Thonburi,system-ui,sans-serif;overflow-x:clip}
main{max-width:1080px;margin:0 auto;padding:20px max(16px,env(safe-area-inset-left,0px)) 48px}
h1{font-size:clamp(26px,6vw,40px);line-height:1.25;margin:0 0 8px;text-wrap:balance}
h2{font-size:22px;line-height:1.35;margin:36px 0 12px}h3{font-size:17px;line-height:1.4;margin:0 0 6px;font-weight:600}
p{margin:0 0 12px;max-width:70ch}ul,ol{margin:0 0 12px;padding-left:1.2em;max-width:70ch}li{margin:0 0 8px}
.soft,small{color:var(--soft)}small{display:block;font-size:13px;line-height:1.5}
.key{display:inline-block;background:var(--hot);color:#101418;font-weight:700;font-size:34px;line-height:1.2;padding:4px 12px;border-radius:4px;margin:4px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:28px 32px}
figure{margin:0;border-top:1px solid var(--rule);padding-top:14px}
.chart{display:block;width:100%;height:auto;margin:6px 0}
.chart text{font-family:inherit;font-variant-numeric:tabular-nums}
.t1{font-size:13px;font-weight:600;fill:var(--ink)}.t1.small{font-size:11.5px}.t2{font-size:12px;fill:var(--soft)}.t3{font-size:10.5px;fill:var(--soft)}
.a{fill:var(--a)}.b{fill:var(--b)}.c{fill:var(--c)}.neg{fill:var(--neg)}.hot{fill:var(--hot)}
.line{fill:none;stroke-width:2;stroke-linejoin:round}.a.line{stroke:var(--a)}.b.line{stroke:var(--b)}.c.line{stroke:var(--c)}
.ink.line{stroke:var(--ink);stroke-width:1.8}.base{stroke:var(--rule);stroke-width:1}.dash{stroke:var(--soft);stroke-width:1;stroke-dasharray:4 4;fill:none}
.wave{fill:var(--ink);font-size:14px;font-weight:700;stroke:var(--bg);stroke-width:3;paint-order:stroke}
.stop{stroke:var(--neg);stroke-width:1.6;stroke-dasharray:6 4;fill:none}.stoptext{fill:var(--neg);font-size:12px;font-weight:600}
.tabs{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}
.tabs button{font:inherit;font-size:15px;min-height:44px;padding:6px 14px;border:1px solid var(--rule);border-radius:6px;background:var(--bg);color:var(--ink);cursor:pointer}
.tabs button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}button:focus-visible,summary:focus-visible,a:focus-visible{outline:3px solid var(--a);outline-offset:2px}
.read{min-height:22px;font-size:14px;color:var(--soft);font-variant-numeric:tabular-nums}
[hidden]{display:none!important}
.scroll{overflow-x:auto}table{border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums;width:100%}
th,td{padding:8px 10px;border-bottom:1px solid var(--rule);text-align:right;white-space:nowrap}th:first-child,td:first-child{text-align:left;white-space:normal;min-width:120px}
td.gap{color:var(--soft)}summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600}
.facts{list-style:none;padding:0}.facts li{border-top:1px solid var(--rule);padding:10px 0;margin:0}a{color:var(--a)}
.tag{display:inline-block;font-size:13px;padding:1px 8px;border-radius:4px;border:1px solid var(--rule);color:var(--soft);margin-right:6px}
"""

JS = """
{
  // tabs: a button shows its panel and hides the others in the same group
  document.querySelectorAll('.tabs').forEach(group => {
    group.addEventListener('click', e => {
      const btn = e.target.closest('button'); if (!btn) return;
      group.querySelectorAll('button').forEach(b => {
        const on = b === btn;
        b.setAttribute('aria-pressed', on);
        document.querySelectorAll('[data-panel="' + b.dataset.show + '"]').forEach(p => { p.hidden = !on; });
      });
    });
  });
  // touch or hover a price chart to read the value of that day
  document.querySelectorAll('[data-points]').forEach(box => {
    const pts = JSON.parse(box.dataset.points), svg = box.querySelector('svg'), out = box.querySelector('.read');
    if (!svg || !out || !pts.length) return;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('class', 'dash'); line.setAttribute('y1', 0); line.setAttribute('y2', svg.viewBox.baseVal.height);
    line.style.display = 'none'; svg.appendChild(line);
    const start = out.textContent;
    const move = e => {
      const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * svg.viewBox.baseVal.width;
      let best = pts[0]; for (const p of pts) if (Math.abs(p[0] - x) < Math.abs(best[0] - x)) best = p;
      line.setAttribute('x1', best[0]); line.setAttribute('x2', best[0]); line.style.display = '';
      out.textContent = best[1];
    };
    svg.style.touchAction = 'pan-y';
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', () => { line.style.display = 'none'; out.textContent = start; });
  });
}
"""


def points_attr(points):
    return esc(json.dumps(points, ensure_ascii=False, separators=(",", ":")))


def shell(title, search, body):
    return (f'<!DOCTYPE html>\n<html lang="th"><head><meta charset="utf-8"><title>{esc(title)}</title>\n'
            f'<meta name="claude:search" content="{esc(search)}">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;600;700&display=swap">\n'
            f'<style>{CSS}</style></head>\n<body><main>\n{body}\n</main>\n<script>{JS}</script></body></html>\n')


SVG_VARS = {"--ink": "#101418", "--soft": "#4d5a66", "--rule": "#d9dfe4", "--a": "#257de0", "--b": "#f47230",
            "--c": "#00a383", "--neg": "#d5393a", "--hot": "#ffd84a", "--bg": "#ffffff"}


def standalone(svg):
    """The same chart as its own SVG file: light colours written in, editable for slides."""
    css = "".join(m for m in re.findall(r"\.(?:chart text|t[123]|a|b|c|neg|hot|line|ink|base|dash|stop|wave)[^{}]*\{[^}]*\}", CSS))
    for k, v in SVG_VARS.items():
        css = css.replace(f"var({k})", v)
    css = css.replace("font-family:inherit", 'font-family:"IBM Plex Sans Thai","Noto Sans Thai",Thonburi,sans-serif')
    head, rest = svg.split(">", 1)
    return f'{head}><style>{css}</style><rect width="100%" height="100%" fill="#ffffff"/>{rest}'
