#!/usr/bin/env python3
"""Draw the technical page for one stock: Elliott counts, Fibonacci, SMA, RSI, MACD, reversal signs.

  chart_page.py facts --prices prices.json --ticker KO --currency USD
  chart_page.py build --prices prices.json --ticker KO --name "Coca-Cola" --currency USD \\
                      --price-source "FMP" --price-asof 2026-12-31 --analysis analysis.json --out DIR

Options: --years 3 (stretch used for the wave count), --sma 20,50,200, --macd 12,26,9, --rsi 14.
`facts` prints every computed figure, so the reading is written from them. `build` writes
DIR/index.html and one SVG file per chart. Standard library only, no network.
"""
import argparse
import json
import os
import sys

import elliott
import page
import prices as px
import signals as sg
from page import W, esc, fmt, iso_thai, thai_date

SIDE = {True: "ขึ้น", False: "ลง"}


TAG = {"ok": "ยืนยันแล้ว", "back": "ยืนยันแล้ว แต่ราคากลับข้ามเส้น", "open": "ยังไม่ยืนยัน", "failed": "ล้มเหลว", "level": "ระดับราคา"}


def where(w):
    """Which wave the count says the price is in, in words."""
    if w["now"] == "รอบใหม่":
        return f"เริ่มขา{SIDE[w['after_up']]}ใหม่หลังจบ A-B-C"
    if w["now"] in "ABC":
        return f"คลื่น {w['now']} ของการปรับฐาน" + (f"หลังขา{SIDE[w['up']]}" if w["kind"] == "impulse" else f"ทาง{SIDE[w['up']]}")
    return f"คลื่น {w['now']} ของขา{SIDE[w['up']]}"


def what_next(w):
    """What the count says comes after the open wave, small counter-waves included."""
    go, back = SIDE[w["up"]], SIDE[not w["up"]]
    if w["now"] == "รอบใหม่":
        return "ถ้านับถูก ขานี้ยังเพิ่งเริ่ม"
    if w["kind"] == "abc":
        return "ถ้านับถูก " + {"A": f"ต่อไปคือคลื่น B ทาง{back} แล้วคลื่น C ทาง{go}", "B": f"ต่อไปคือคลื่น C ทาง{go}",
                              "C": f"หลังจบคลื่นนี้ ขา{back}เดิมจะไปต่อ"}[w["now"]]
    return "ถ้านับถูก " + {"1": f"ต่อไปคือคลื่น 2 ที่สวนทาง{back} แล้วคลื่น 3 ทาง{go}", "2": f"ต่อไปคือคลื่น 3 ทาง{go}",
                          "3": f"ต่อไปคือคลื่น 4 ที่สวนทาง{back} แล้วคลื่น 5 ทาง{go}", "4": f"ต่อไปคือคลื่น 5 ทาง{go} ซึ่งเป็นคลื่นสุดท้ายของขานี้",
                          "5": f"หลังจบคลื่นนี้คือการปรับฐาน A-B-C ทาง{back}", "A": f"ต่อไปคือคลื่น B ทาง{go} แล้วคลื่น C ทาง{back}",
                          "B": f"ต่อไปคือคลื่น C ทาง{back}", "C": f"หลังจบคลื่นนี้คือขา{go}รอบใหม่"}[w["now"]]


def deciding(x):
    """Every price that proves one of the counts wrong: [(below?, price, which count)]."""
    out = []
    for name, w in (("แบบหลัก", x["main"]), ("แบบสำรอง", x["alt"])):
        if w:
            out.append((w["wrong_below"], w["stop"], name))
            if w["limit"]:
                out.append((not w["wrong_below"], w["limit"][0], name))
    now = x["close"][-1]
    return sorted(out, key=lambda q: abs(q[1] / now - 1))


def tie(x):
    """Said when the two counts fit about equally well, so neither leads."""
    if x["main"] and x["alt"] and x["main"]["score"] - x["alt"]["score"] < 0.05:
        return "แบบหลักกับแบบสำรองเข้ารูปพอกัน จึงยังบอกไม่ได้ว่าแบบไหนนำ"
    return ""


def analyse(bars, years, lens):
    x = sg.everything(bars, lens)
    part, _ = px.last_n_years(bars, years)
    off = len(bars) - len(part)
    main, alt = elliott.count(part)
    for c in (main, alt):
        for q in (c or {}).get("points", []):
            q["i"] += off
    x["main"], x["alt"], x["fib"] = main, alt, sg.fib_levels(part, x["base"])
    if x["fib"]:
        for k in ("a", "b"):
            x["fib"][k] = dict(x["fib"][k], i=x["fib"][k]["i"] + off)
    x["lens"] = lens
    x["record"], x["base_up"] = sg.record(x)
    return x


def evidence(bars, x):
    """Signs on the latest bars: [(bull, status, sentence)], status as in TAG."""
    out, n = [], len(bars) - 1
    day = lambda i: thai_date(bars[i]["date"])
    close = x["close"][-1]
    for key, window in (("rsi_exit", 20), ("macd_cross", 20), ("sma_cross", 60)):
        last = [(b, i) for k, b, i in x["events"] if k == key and n - i <= window][-1:]
        for bull, i in last:
            out.append((bull, "ok", f"{sg.LABEL[key][0 if bull else 1]} วันที่ {day(i)}"))
    for key, name in (("rsi_div", "RSI"), ("macd_div", "MACD")):
        for bull, a, b in x["div"][key][-1:]:
            known = b["seen"] if b["seen"] is not None else n
            if n - known > 40:
                continue
            word = "ราคาทำจุดต่ำใหม่" if bull else "ราคาทำจุดสูงใหม่"
            out.append((bull, "ok" if b["seen"] is not None else "open", f"{word} แต่ {name} ไม่ตาม ({day(a['i'])} ราคา {fmt(a['p'])} กับ {day(b['i'])} ราคา {fmt(b['p'])})"
                        + ("" if b["seen"] is not None else " จุดหลังยังขยับได้ จึงยังไม่ยืนยัน")))
    for s in x["shapes"]:
        if s["old"] or s["failed"] is not None and n - s["failed"] > 20 or s["done"] is not None and n - s["done"] > 40:
            continue
        line = s["line"](n)
        side = "เหนือ" if s["bull"] else "ใต้"
        if s["failed"] is not None:
            text = f"{s['name']} ล้มเหลววันที่ {day(s['failed'])}"
        elif s["done"] is not None:
            text = f"{s['name']} ยืนยันวันที่ {day(s['done'])} เส้นยืนยันตอนนี้อยู่ที่ {fmt(line)}"
            crossed_back = close < line if s["bull"] else close > line
            if crossed_back:
                text += f" แต่ราคาปิดล่าสุดกลับมาอยู่{'ใต้' if s['bull'] else 'เหนือ'}เส้นนี้แล้ว"
        else:
            text = f"{s['name']} กำลังก่อตัว ต้องปิด{side} {fmt(line)} จึงยืนยัน"
        out.append((s["bull"], "failed" if s["failed"] is not None else ("back" if crossed_back else "ok") if s["done"] is not None else "open", text))
    f = x["fib"]
    if f:
        r, lv = min(f["levels"], key=lambda q: abs(q[1] - close))
        if abs(lv / close - 1) <= x["base"]:
            out.append((f["b"]["k"] == "H", "level", f"ราคาอยู่ใกล้ Fibonacci {r:.1%} ที่ {fmt(lv)}"))
    return out


def facts(bars, x, cur):
    n = len(bars) - 1
    c = x["close"][-1]
    out = [f"ราคาปิด {fmt(c)} {cur} วันที่ {bars[-1]['date']} ข้อมูล {len(bars)} วัน ตั้งแต่ {bars[0]['date']} ปกติขยับวันละ {x['base']:.1%}"]
    for k in sorted(x["sma"]):
        v = x["sma"][k][-1]
        out.append(f"SMA{k}: " + (f"{fmt(v)} ราคาอยู่{'เหนือ' if c > v else 'ใต้'} {abs(c / v - 1):.1%}" if v else "ข้อมูลไม่พอ"))
    r, line, sig = x["rsi"][-1], x["macd"][-1], x["signal"][-1]
    out.append(f"RSI {r:.1f}" if r is not None else "RSI: ข้อมูลไม่พอ")
    out.append(f"MACD {line:.3f} เส้นสัญญาณ {sig:.3f}" if sig is not None else "MACD: ข้อมูลไม่พอ")
    f = x["fib"]
    if f:
        out.append(f"Fibonacci จากขา {fmt(f['a']['p'])} ({bars[f['a']['i']]['date']}) ถึง {fmt(f['b']['p'])} ({bars[f['b']['i']]['date']}): "
                   + ", ".join(f"{r:.1%} = {fmt(v)}" for r, v in f["levels"]))
    for name, w in (("นับแบบหลัก", x["main"]), ("นับแบบสำรอง", x["alt"])):
        if not w:
            out.append(f"{name}: ไม่มีแบบที่ผ่านกฎ")
            continue
        out.append(f"{name}: {where(w)} คะแนนเข้ารูป {w['score']:.2f}; "
                   + " ".join(f"{lab}={fmt(q['p'])}@{bars[q['i']]['date']}" for lab, q in zip(["เริ่ม"] + w["names"], w["points"]))
                   + f"; ผิดเมื่อราคา{'ต่ำกว่า' if w['wrong_below'] else 'สูงกว่า'} {fmt(w['stop'])}"
                   + ("; บริเวณที่สัดส่วนชี้ " + ", ".join(f"{a} = {fmt(v)}" for a, v in w["zones"]) if w["zones"] else "")
                   + (f" หรือ{'สูงกว่า' if w['wrong_below'] else 'ต่ำกว่า'} {fmt(w['limit'][0])} (เพราะ{w['limit'][1]})" if w["limit"] else "") + f"; {what_next(w)}")
    if tie(x):
        out.append(tie(x))
    if x["main"] and x["alt"]:
        out.append("ราคาที่ตัดสินว่าแบบไหนผิด เรียงจากใกล้ราคาปัจจุบัน: " + ", ".join(f"{'ต่ำกว่า' if b else 'สูงกว่า'} {fmt(v)} {n}ผิด" for b, v, n in deciding(x)))
    ev = evidence(bars, x)
    for bull in (True, False):
        got = [f"{TAG[ok]}: {t}" for b, ok, t in ev if b == bull]
        signs = sum(1 for b, ok, _ in ev if b == bull and ok != "level")
        out.append(f"สัญญาณกลับตัว{SIDE[bull]} ({signs}): " + ("; ".join(got) or "ไม่มี"))
    for q in x["record"]:
        if q["n"]:
            out.append(f"สถิติ {sg.LABEL[q['key']][0 if q['bull'] else 1]}: เกิด {q['n']} ครั้ง ราคาไปทางเดียวกับสัญญาณหลัง 60 วันทำการ {q['good']} ครั้ง" + (f" ({q['good'] / q['n']:.0%}, 95% CI {sg.wilson(q['good'], q['n'])[0]:.0%}-{sg.wilson(q['good'], q['n'])[1]:.0%})" if q['n'] >= 10 else " น้อยเกินไปที่จะสรุป") + f"; วันทั่วไป {q['base']:.0%}")
    return out


class Plot:
    """One SVG with the price on top and RSI and MACD below on the same dates."""

    def __init__(self, bars, x, start, extra=(), margin=56):
        self.bars, self.x, self.s = bars, x, max(0, start)
        self.e = len(bars) - 1
        self.left, self.right = 4, W - margin
        part = bars[self.s:]
        lo = min([b["low"] for b in part] + [v for v in extra])
        hi = max([b["high"] for b in part] + [v for v in extra])
        pad = (hi - lo) * 0.07
        self.lo, self.hi = lo - pad, hi + pad
        self.top, self.bot = 8, 268
        self.under, self.over, self.side = [], [], []

    def px(self, i):
        return self.left + (self.right - self.left) * (i - self.s) / max(self.e - self.s, 1)

    def py(self, v):
        return self.top + (self.hi - v) / (self.hi - self.lo) * (self.bot - self.top)

    def path(self, values, cls, y=None):
        y = y or self.py
        every = max(1, (self.e - self.s) // 520)
        d, pen = [], False
        for i in range(self.s, self.e + 1):
            if values[i] is None:
                pen = False
            elif (self.e - i) % every == 0:
                d.append(f"{'L' if pen else 'M'}{self.px(i):.1f},{y(values[i]):.1f}")
                pen = True
        return f'<path class="{cls}" d="{"".join(d)}"/>'

    def level(self, v, text, cls="dash", tcls="t2"):
        self.under.append(f'<line class="{cls}" x1="{self.left}" x2="{self.right}" y1="{self.py(v):.1f}" y2="{self.py(v):.1f}"/>')
        self.side.append([self.py(v), text, tcls])

    def waves(self, w):
        pts = w["points"]
        d = "".join(f"{'L' if k else 'M'}{self.px(q['i']):.1f},{self.py(q['p']):.1f}" for k, q in enumerate(pts))
        self.over.append(f'<path class="a line" d="{d}"/>')
        for lab, q in zip([""] + w["names"], pts):
            y = self.py(q["p"]) + (-9 if q["k"] == "H" else 19)
            lab = "ใหม่" if lab == "รอบใหม่" else lab
            if lab:
                self.over.append(f'<text class="wave" x="{min(max(self.px(q["i"]), 8), self.right - 4):.1f}" y="{y:.1f}" text-anchor="middle">{lab}</text>')

    def svg(self, label):
        x, h = self.x, 470
        now = x["close"][-1]
        out = self.under + [self.path(x["close"], "ink line")] + self.over
        out.append(f'<circle class="hot" cx="{self.px(self.e):.1f}" cy="{self.py(now):.1f}" r="4.5" stroke="#101418" stroke-width="1.2"/>')
        self.side.append([self.py(now), fmt(now, 0 if now >= 1000 else 2), "t1"])
        self.side.sort(key=lambda q: q[0])
        for a, b in zip(self.side, self.side[1:]):
            b[0] = max(b[0], a[0] + 14)
        over = self.side[-1][0] - (self.bot - 2)
        for k in range(len(self.side) - 1, -1, -1):
            if over > 0:
                self.side[k][0] = min(self.side[k][0], self.bot - 2 - 14 * (len(self.side) - 1 - k))
        out += [f'<text class="{c}" x="{self.right + 7}" y="{y + 4:.1f}">{esc(t)}</text>' for y, t, c in self.side]
        for i, anchor in ((self.s, "start"), (self.e, "end")):
            d = self.bars[i]["date"]
            out.append(f'<text class="t2" x="{self.px(i):.1f}" y="286" text-anchor="{anchor}">{page.THAI_MONTHS[d.month - 1]} {d.year}</text>')
        # RSI, 0 to 100
        ry = lambda v: 304 + (100 - v) / 100 * 70
        for lv in (30, 70):
            out.append(f'<line class="dash" x1="{self.left}" x2="{self.right}" y1="{ry(lv):.1f}" y2="{ry(lv):.1f}"/><text class="t3" x="{self.right + 7}" y="{ry(lv) + 4:.1f}">{lv}</text>')
        out.append(self.path(x["rsi"], "a line", ry))
        r = x["rsi"][-1]
        out.append(f'<text class="t1 small" x="{self.right + 7}" y="{ry(50) + 4:.1f}">RSI {r:.0f}</text>' if r is not None else "")
        # MACD
        vals = [v for s in (x["macd"], x["signal"], x["hist"]) for v in s[self.s:] if v is not None]
        if vals:
            top = max(abs(v) for v in vals) or 1
            my = lambda v: 424 - v / top * 36
            out.append(f'<line class="base" x1="{self.left}" x2="{self.right}" y1="424" y2="424"/>')
            every = max(1, (self.e - self.s) // 260)
            for i in range(self.e, self.s, -every):
                v = x["hist"][i]
                if v is not None:
                    a, b = sorted((my(v), 424))
                    out.append(f'<rect class="{"c" if v >= 0 else "neg"}" x="{self.px(i) - .5:.1f}" y="{a:.1f}" width="1.1" height="{max(b - a, .4):.1f}"/>')
            out.append(self.path(x["macd"], "a line", my) + self.path(x["signal"], "b line", my))
            out.append(f'<text class="t1 small" x="{self.right + 7}" y="428">MACD</text>')
        return page._svg(h, "".join(out), label)

    def points(self, cur):
        out, every = [], max(1, (self.e - self.s) // 400)
        for i in range(self.e, self.s - 1, -every):
            r, m = self.x["rsi"][i], self.x["macd"][i]
            out.append([round(self.px(i), 1), f"{thai_date(self.bars[i]['date'])} ปิด {fmt(self.x['close'][i])} {cur}"
                        + (f" RSI {r:.0f}" if r is not None else "") + (f" MACD {m:.2f}" if m is not None else "")])
        return out[::-1]


def share(q):
    """'27 จาก 46' plus the percentage and its 95% interval once there are ten or more."""
    if q["n"] < 10:
        return f"{q['good']} จาก {q['n']}"
    lo, hi = sg.wilson(q["good"], q["n"])
    return f"{q['good']} จาก {q['n']}<small>{q['good'] / q['n']:.0%} ({lo:.0%} ถึง {hi:.0%})</small>"


def wave_text(w, cur):
    side = "ต่ำกว่า" if w["wrong_below"] else "สูงกว่า"
    now = where(w) if w["now"] == "รอบใหม่" else "อยู่ใน" + where(w)
    zone = " บริเวณที่สัดส่วน Fibonacci ชี้ (คิดเป็นเปอร์เซ็นต์) คือ " + ", ".join(f"{fmt(v)} ({a})" for a, v in w["zones"]) if w["zones"] else ""
    lim = f" หรือ{'สูงกว่า' if w['wrong_below'] else 'ต่ำกว่า'} {fmt(w['limit'][0])} {cur}" if w["limit"] else ""
    why = f" ที่ราคา {fmt(w['limit'][0])} {w['limit'][1]}" if w["limit"] else ""
    return f"<p>{esc(now)} {esc(what_next(w))}</p><p><strong>การนับนี้ผิดทันทีถ้าราคา{side} {fmt(w['stop'])} {esc(cur)}{esc(lim)}</strong>{esc(why)}{esc(zone)}</p>"


def build(bars, x, notes, a, args):
    cur, n = args.currency, len(bars) - 1
    tabs = []

    def add(key, name, plot, head, body):
        tabs.append((key, name, plot, head, body))

    for key, name, w in (("main", "Elliott หลัก", x["main"]), ("alt", "Elliott สำรอง", x["alt"])):
        if not w:
            continue
        s = w["points"][0]["i"]
        stops = [w["stop"]] + ([w["limit"][0]] if w["limit"] and abs(w["limit"][0] / x["close"][-1] - 1) < 0.4 else [])
        p = Plot(bars, x, s - max(10, (n - s) // 14), stops)
        for v in stops:
            p.level(v, fmt(v), "stop", "stoptext")
        p.waves(w)
        add(key, name, p, f"{'แบบหลัก' if key == 'main' else 'แบบสำรอง'}: {where(w)}", wave_text(w, cur) + (f"<p>{esc(tie(x))}</p>" if tie(x) else "") + "<small>เส้นแดงคือราคาที่ทำให้การนับนี้ผิด</small>")
    f = x["fib"]
    if f:
        s = f["a"]["i"]
        p = Plot(bars, x, s - max(8, (n - s) // 14), [f["a"]["p"], f["b"]["p"]], 88)
        for r, v in f["levels"]:
            p.level(v, f"{r * 100:.1f}% {fmt(v, 0 if v >= 1000 else 1)}")
        p.over.append(f'<path class="b line" d="M{p.px(f["a"]["i"]):.1f},{p.py(f["a"]["p"]):.1f}L{p.px(f["b"]["i"]):.1f},{p.py(f["b"]["p"]):.1f}"/>')
        span = f["b"]["p"] - f["a"]["p"]
        back = (f["b"]["p"] - x["close"][-1]) / span
        add("fib", "Fibonacci", p, f"ราคา{'ย่อ' if span > 0 else 'เด้ง'}มาแล้ว {back:.0%} ของขา{SIDE[span > 0]}ล่าสุด" if back >= 0 else f"ราคาไปเลยปลายขา{SIDE[span > 0]}ล่าสุดแล้ว",
            f"<p>วัดจาก {fmt(f['a']['p'])} ({thai_date(bars[f['a']['i']]['date'])}) ถึง {fmt(f['b']['p'])} ({thai_date(bars[f['b']['i']]['date'])}) </p>")
    lens = sorted(x["sma"])
    p = Plot(bars, x, n - 260, [])
    for k, cls in zip(lens, "abc"):
        p.under.append(p.path(x["sma"][k], f"{cls} line"))
    have = [k for k in lens if x["sma"][k][-1]]
    above = [k for k in have if x["close"][-1] > x["sma"][k][-1]]
    head = "ราคาอยู่เหนือ SMA ทุกเส้น" if len(above) == len(have) else "ราคาอยู่ใต้ SMA ทุกเส้น" if not above else "ราคาอยู่เหนือ SMA" + ", ".join(map(str, above)) + " แต่ใต้ SMA" + ", ".join(str(k) for k in have if k not in above)
    names = {"a": "ฟ้า", "b": "ส้ม", "c": "เขียว"}
    add("sma", "SMA", p, head, "<p>" + esc(" · ".join(f"เส้น{names[c]} SMA{k} = {fmt(x['sma'][k][-1])}" for k, c in zip(lens, "abc") if x["sma"][k][-1])) + "</p>")

    b = [f"<h1>{esc(a['headline'])}</h1>",
         f"<p class=\"soft\">{esc(args.name or args.ticker)} ({esc(args.ticker)}) กราฟรายวัน</p>",
         f"<div class=\"key\">{fmt(x['close'][-1])} {esc(cur)}</div><p>ราคาปิด {thai_date(bars[-1]['date'])}</p>"]
    b.append('<div class="tabs">' + "".join(f'<button type="button" data-show="{k}" aria-pressed="{"true" if i == 0 else "false"}">{nm}</button>' for i, (k, nm, *_ ) in enumerate(tabs)) + "</div>")
    svgs = []
    for i, (k, nm, p, head, body) in enumerate(tabs):
        svg = p.svg(head)
        svgs.append((k, svg))
        b.append(f'<section data-panel="{k}" data-points="{page.points_attr(p.points(cur))}"{"" if i == 0 else " hidden"}><h3>{esc(head)}</h3>{svg}<div class="read">แตะที่กราฟเพื่ออ่านค่าแต่ละวัน</div>{body}</section>')
    if not x["main"]:
        b.append("<p>ช่วงนี้ไม่มีการนับ Elliott แบบไหนที่ผ่านกฎครบ จึงไม่แสดงการนับ</p>")
    ev = evidence(bars, x)
    b.append("<h2>สัญญาณกลับตัวตอนนี้</h2><div class=\"grid\">")
    for bull in (True, False):
        got = [(ok, t) for q, ok, t in ev if q == bull]
        b.append(f"<section><h3>ฝั่งกลับตัว{SIDE[bull]}</h3>" + ("<ul class=\"facts\">" + "".join(f'<li><span class="tag">{TAG[ok]}</span>{esc(t)}</li>' for ok, t in got) + "</ul>" if got else "<p class=\"soft\">ยังไม่มีสัญญาณ</p>") + "</section>")
    b.append("</div>")
    b.append("<h2>อ่านรวมกัน</h2>" + "".join(f"<p>{esc(t)}</p>" for t in a["reading"]))
    b.append("<h2>สัญญาณแบบนี้เคยได้ผลกับหุ้นตัวนี้แค่ไหน</h2>")
    seen = [q for q in x["record"] if q["n"]]
    if seen:
        yrs = (bars[-1]["date"] - bars[0]["date"]).days / 365.25
        b.append(f"<p>นับจากข้อมูล {yrs:.0f} ปี ดูว่าหลังสัญญาณ 60 วันทำการ ราคาไปทางเดียวกับสัญญาณกี่ครั้ง เทียบกับการเลือกวันไหนก็ได้</p><div class=\"scroll\"><table><thead><tr><th>สัญญาณ</th><th>ไปทางเดียวกัน</th><th>วันทั่วไป</th></tr></thead><tbody>"
                 + "".join(f"<tr><td>{esc(sg.LABEL[q['key']][0 if q['bull'] else 1])}</td><td>{share(q)}</td><td>{q['base']:.0%}</td></tr>" for q in seen)
                 + "</tbody></table></div><small>วงเล็บคือ 95% CI ถ้าช่วงนี้คลุมค่าของวันทั่วไป แปลว่ายังแยกไม่ออกจากการเลือกวันสุ่ม สัญญาณที่เกิดไม่ถึง 10 ครั้งน้อยเกินไปที่จะสรุป และดูหลายสัญญาณพร้อมกัน บางตัวอาจดูดีโดยบังเอิญ สถิติไม่รวมค่าธรรมเนียมและปันผล</small>")
    else:
        b.append("<p>ข้อมูลสั้นเกินไปที่จะนับสถิติ</p>")
    b.append("<h2>ข้อจำกัด</h2><ul><li>การนับ Elliott Wave เป็นการตีความ กราฟเดียวนับได้หลายแบบ หน้านี้จึงแสดงสองแบบ พร้อมราคาที่ทำให้แต่ละแบบผิด</li>"
             "<li>โปรแกรมนับเฉพาะ impulse 5 คลื่นกับ A-B-C ไม่นับ diagonal, triangle และการปรับฐานแบบผสม</li>"
             f"<li>SMA {', '.join(map(str, lens))} วัน, MACD {', '.join(map(str, x['lens']['macd']))}, RSI {x['lens']['rsi']} วัน คำนวณจากราคารายวัน</li>"
             + "".join(f"<li>{esc(t)}</li>" for t in notes) + "</ul>"
             + f"<p class=\"soft\">ที่มา: ราคาจาก {esc(args.price_source)} ดึงเมื่อ {esc(iso_thai(args.price_asof))} หน้านี้สรุปข้อมูล ไม่ใช่คำแนะนำให้ซื้อหรือขาย</p>")
    os.makedirs(args.out, exist_ok=True)
    search = f"Technical chart page for the stock {args.ticker}: Elliott Wave main and alternative counts with the price that proves each wrong, Fibonacci levels, SMA, RSI, MACD, reversal signs and how often they worked before. In Thai."
    with open(os.path.join(args.out, "index.html"), "w", encoding="utf-8") as fh:
        fh.write(page.shell(f"กราฟเทคนิค {args.ticker}", search, "\n".join(b)))
    for k, svg in svgs:
        with open(os.path.join(args.out, f"{args.ticker}-{k}.svg"), "w", encoding="utf-8") as fh:
            fh.write(page.standalone(svg))
    return [k for k, _ in svgs]


def read_analysis(path):
    with open(path, encoding="utf-8") as f:
        a = json.load(f)
    if not isinstance(a.get("headline"), str) or not isinstance(a.get("reading"), list) or not a["reading"]:
        raise ValueError("analysis.json needs headline (str) and reading (list of paragraphs)")
    page.no_advice(a)
    return a


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("mode", choices=["facts", "build"])
    p.add_argument("--prices", required=True), p.add_argument("--ticker", required=True), p.add_argument("--currency", required=True)
    p.add_argument("--name"), p.add_argument("--price-source"), p.add_argument("--price-asof"), p.add_argument("--analysis"), p.add_argument("--out")
    p.add_argument("--market", choices=["US", "TH", "HK"]), p.add_argument("--years", type=int, default=3), p.add_argument("--sma", default="20,50,200"), p.add_argument("--macd", default="12,26,9"), p.add_argument("--rsi", type=int, default=14)
    a = p.parse_args(argv)
    try:
        lens = {"sma": sorted(int(v) for v in a.sma.split(",")), "macd": [int(v) for v in a.macd.split(",")], "rsi": a.rsi}
        if len(lens["sma"]) != 3 or len(lens["macd"]) != 3:
            raise ValueError("--sma and --macd take three numbers each")
        d = px.load(a.prices, a.market or {"USD": "US", "THB": "TH", "HKD": "HK"}.get(a.currency))
        if not d["ohlc"]:
            raise ValueError("this file has closing prices only; swing highs and lows need open, high, low and close")
        bars = [b for b in d["bars"] if None not in (b["open"], b["high"], b["low"])]
        if len(bars) < 120:
            raise ValueError(f"only {len(bars)} days of prices; at least 120 are needed")
        x = analyse(bars, a.years, lens)
        if a.mode == "facts":
            print("\n".join(d["notes"] + d["moves"] + facts(bars, x, a.currency)))
            return 0
        if not (a.analysis and a.out and a.price_source and a.price_asof):
            p.error("build needs --analysis, --out, --price-source and --price-asof")
        names = build(bars, x, d["notes"], read_analysis(a.analysis), a)
        print(f"wrote {a.out}/index.html and {len(names)} SVG charts: {', '.join(names)}")
        return 0
    except (ValueError, OSError, KeyError) as e:
        print(f"STOP {type(e).__name__}: {e}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
