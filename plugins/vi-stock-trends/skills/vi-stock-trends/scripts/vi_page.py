#!/usr/bin/env python3
"""Draw the value-investing page for one stock: statement trends, price history, valuation.

  vi_page.py facts --company company.json [--prices prices.json]
  vi_page.py build --company company.json [--prices prices.json --price-source "..." --price-asof 2026-12-31]
                   --analysis analysis.json --out DIR

`facts` prints every figure worked out here, so the analysis is written from them.
`build` writes DIR/index.html and one SVG file per chart. Standard library only, no network.
"""
import argparse
import datetime as dt
import json
import os
import sys

import page
import prices as px
import statements as st
from page import compact, esc, fmt, iso_thai, scale_for, thai_date

MARKET = {"TH": "ตลาดหุ้นไทย", "HK": "ตลาดหุ้นฮ่องกง", "US": "ตลาดหุ้นสหรัฐ"}


def pct(v, d=1):
    return "ไม่มีข้อมูล" if v is None else f"{v * 100:,.{d}f}%"


def div(a, b):
    return a / b if a is not None and b not in (None, 0) else None


def cagr(a, b, n):
    return (b / a) ** (1 / n) - 1 if a and b and a > 0 and b > 0 and n > 0 else None


def metrics(c):
    """One dict per fiscal year. A ratio with a missing part is None, never guessed."""
    out = {}
    for y in sorted(c["years"]):
        g = lambda k, yy=y: st.val(c, yy, k)
        prev = str(int(y) - 1)
        eq0, eq1 = g("equity", prev), g("equity")
        m = {k: g(k) for k in st.FIELDS}
        m["gross_margin"] = div(g("gross_profit"), g("revenue"))
        m["op_margin"] = div(g("operating_income"), g("revenue"))
        m["net_margin"] = div(g("net_income"), g("revenue"))
        m["fcf"] = g("ocf") - g("capex") if None not in (g("ocf"), g("capex")) else None
        m["net_debt"] = g("debt") - g("cash") if None not in (g("debt"), g("cash")) else None
        m["roe"] = div(g("net_income"), (eq0 + eq1) / 2) if eq0 and eq1 and eq0 > 0 and eq1 > 0 else None
        tax = div(g("tax"), g("pretax"))
        cap = None if None in (g("debt"), g("equity"), g("cash")) else g("debt") + g("equity") + (g("minority") or 0) - g("cash")
        m["roic"] = div(g("operating_income") * (1 - tax), cap) if None not in (g("operating_income"), tax) and 0 <= tax < 1 and cap and cap > 0 else None
        m["cover"] = div(g("operating_income"), g("interest_expense"))
        m["payout"] = div(g("dividends_paid"), g("net_income")) if (g("net_income") or 0) > 0 else None
        out[y] = m
    return out


def pe_history(c, bars):
    """[(label, P/E)], every one worked out the same way, the last one being now.

    The price is taken on today's calendar day one, two, three years back, and divided by the EPS
    of the fiscal year that is as old then as the newest accounts are now. Setting today's price,
    a year after the last accounts, beside year-end prices would compare unlike things.
    """
    ys = sorted(c["years"])
    shares = {y: st.val(c, y, "shares") for y in ys}
    ok_from = ys[0]
    for a, b in zip(ys, ys[1:]):  # after a split, older per-share figures may not match the price
        if shares[a] and shares[b] and not 0.7 < shares[b] / shares[a] < 1.4:
            ok_from = b
    end = lambda y: dt.date.fromisoformat((c["years"][y].get("_end") or f"{y}-12-31")[:10])
    today = bars[-1]["date"]
    lag = max((today - end(ys[-1])).days, 0)
    out = []
    for y in ys:
        eps, back = st.val(c, y, "eps"), int(ys[-1]) - int(y)
        day = today.replace(year=today.year - back, day=min(today.day, 28 if today.month == 2 else 31))
        b = bars[-1] if y == ys[-1] else px.close_on(bars, day)
        out.append(("ตอนนี้" if y == ys[-1] else str(day.year), b["close"] / eps if y >= ok_from and b and eps and eps > 0 else None))
    return out, lag


def valuation(c, m, bars):
    if not bars:
        return {}
    last = bars[-1]
    y = max(m)
    r = m[y]
    now = c.get("shares_now")
    shares = now["v"] if now else r["shares"]
    cap = last["close"] * shares if shares else None
    hist, lag = pe_history(c, bars)
    return {"price": last["close"], "date": last["date"], "year": y, "mcap": cap, "shares": shares,
            "shares_from": f"จำนวนหุ้นล่าสุดจาก {c['sources'][now['src']]['name']}" if now else f"จำนวนหุ้นถัวเฉลี่ยปี {y}",
            "pe": div(last["close"], r["eps"]) if (r["eps"] or 0) > 0 else None,
            "pb": div(cap, r["equity"]) if (r["equity"] or 0) > 0 else None,
            "fcf_yield": div(r["fcf"], cap), "div_yield": div(r["dps"], last["close"]),
            "pe_hist": hist, "lag": lag}


def pe_note(v):
    d = v["date"]
    months = round(v["lag"] / 30.4)
    return (f"ทุกแท่งคิดแบบเดียวกัน: ราคาช่วงวันที่ {d.day} {page.THAI_MONTHS[d.month - 1]} ของแต่ละปี หารกำไรต่อหุ้นของปีบัญชีล่าสุดที่จบก่อนหน้านั้น"
            + (f"ราว {months} เดือน" if months else ""))


def no_equity(m, cur):
    """Why ROE and P/B cannot exist, when owners' equity is zero or negative."""
    bad = [(y, m[y]["equity"]) for y in sorted(m) if m[y]["equity"] is not None and m[y]["equity"] <= 0]
    if not bad:
        return None
    d, unit = scale_for([x for _, x in bad])
    return f"ส่วนของผู้ถือหุ้นติดลบ (ปี {bad[-1][0]} {compact(bad[-1][1], d)} {unit}{cur})"


def facts(c, m, v):
    """Plain sentences of computed figures. The analysis may quote these and nothing else."""
    ys = sorted(m)
    n = len(ys)
    cur = c["currency"]
    out = []

    def span(k, label, money=True):
        seq = [(y, m[y][k]) for y in ys if m[y][k] is not None]
        if len(seq) < 2:
            out.append(f"{label}: ข้อมูลไม่พอดูแนวโน้ม ({len(seq)} ปี)")
            return
        (y0, a), (y1, b) = seq[0], seq[-1]
        d, unit = scale_for([a, b]) if money else (1, "")
        show = compact if money else lambda q, _: f"{q:,.2f}"
        g = cagr(a, b, int(y1) - int(y0))
        out.append(f"{label}: {show(a, d)} -> {show(b, d)} {unit}{cur if money else ''} ({y0}-{y1}) "
                   + (f"เฉลี่ยปีละ {pct(g)}" if g is not None else "คิดอัตราเติบโตเฉลี่ยไม่ได้เพราะมีปีติดลบ")
                   + f" | รายปี " + ", ".join(f"{y} {show(x, d)}" for y, x in seq))

    span("revenue", "รายได้"), span("net_income", "กำไรสุทธิ"), span("eps", "กำไรต่อหุ้น", False), span("dps", "ปันผลต่อหุ้น", False), span("equity", "ส่วนของผู้ถือหุ้น")
    for k, label in (("gross_margin", "อัตรากำไรขั้นต้น"), ("op_margin", "อัตรากำไรดำเนินงาน"), ("net_margin", "อัตรากำไรสุทธิ"),
                     ("roe", "ROE (ส่วนผู้ถือหุ้นเฉลี่ยต้นปีปลายปี)"), ("roic", "ROIC (กำไรดำเนินงานหลังภาษี / เงินทุนสุทธิปลายปี)"),
                     ("payout", "ปันผลจ่าย / กำไร")):
        seq = [(y, m[y][k]) for y in ys if m[y][k] is not None]
        why = f"คิดไม่ได้ เพราะ{no_equity(m, cur)}" if k == "roe" and no_equity(m, cur) else "ไม่มีข้อมูลพอคำนวณ"
        out.append(f"{label}: " + (", ".join(f"{y} {pct(x)}" for y, x in seq) if seq else why))
    both = [y for y in ys if m[y]["fcf"] is not None and m[y]["net_income"] is not None]
    if both:
        f, p = sum(m[y]["fcf"] for y in both), sum(m[y]["net_income"] for y in both)
        o = sum(m[y]["ocf"] for y in both)
        d, unit = scale_for([f, p, o])
        out.append(f"เงินสดรวม {both[0]}-{both[-1]} ({len(both)} ปี): จากดำเนินงาน {compact(o, d)}, หลัง capex {compact(f, d)}, กำไรสุทธิ {compact(p, d)} {unit}{cur}; "
                   f"เงินสดหลัง capex / กำไร = {pct(div(f, p), 0) if p > 0 else 'คิดไม่ได้เพราะกำไรรวมติดลบ'}; ปีที่เงินสดหลัง capex เป็นบวก {sum(m[y]['fcf'] > 0 for y in both)} ใน {len(both)}")
        paid = [y for y in both if m[y]["dividends_paid"] is not None]
        if paid:
            dv, fv = sum(m[y]["dividends_paid"] for y in paid), sum(m[y]["fcf"] for y in paid)
            out.append(f"ปันผลจ่ายรวม {paid[0]}-{paid[-1]}: {compact(dv, d)} เทียบเงินสดหลัง capex {compact(fv, d)} {unit}{cur}")
        back = [y for y in both if m[y]["buybacks"] is not None]
        if back:
            out.append(f"ซื้อหุ้นคืนรวม {back[0]}-{back[-1]} ({len(back)} ปี): {compact(sum(m[y]['buybacks'] for y in back), d)} {unit}{cur}")
    else:
        out.append("กระแสเงินสด: แหล่งข้อมูลไม่มีเงินสดจากดำเนินงานหรือ capex ครบ จึงคิดเงินสดหลัง capex ไม่ได้")
    seq = [(y, m[y]["net_debt"]) for y in ys if m[y]["net_debt"] is not None]
    if seq:
        d, unit = scale_for([x for _, x in seq])
        out.append(f"หนี้สุทธิ (ติดลบ = เงินสดมากกว่าหนี้) {unit}{cur}: " + ", ".join(f"{y} {compact(x, d)}" for y, x in seq))
    seq = [(y, m[y]["cover"]) for y in ys if m[y]["cover"] is not None]
    if seq:
        out.append("กำไรดำเนินงาน / ดอกเบี้ยจ่าย (เท่า): " + ", ".join(f"{y} {x:.1f}" for y, x in seq))
    seq = [(y, m[y]["shares"]) for y in ys if m[y]["shares"]]
    if len(seq) > 1:
        out.append(f"จำนวนหุ้นถัวเฉลี่ย: {seq[0][1] / 1e6:,.0f} -> {seq[-1][1] / 1e6:,.0f} ล้านหุ้น ({seq[-1][1] / seq[0][1] - 1:+.1%}, {seq[0][0]}-{seq[-1][0]})")
    if v:
        out.append(f"ราคาปิด {fmt(v['price'])} {cur} วันที่ {v['date']}; เทียบงบปี {v['year']}: P/E {compact(v['pe'])}, P/B {compact(v['pb']) if v['pb'] else 'คิดไม่ได้ เพราะ' + (no_equity(m, cur) or 'ข้อมูลไม่พอ')}, "
                   f"เงินสดหลัง capex / มูลค่าตลาด {pct(v['fcf_yield'])}, ปันผล / ราคา {pct(v['div_yield'])}")
        if v["mcap"]:
            d, unit = scale_for([v["mcap"]])
            out.append(f"มูลค่าตลาด {compact(v['mcap'], d)} {unit}{cur} คิดจาก {v['shares'] / 1e6:,.1f} ล้านหุ้น ({v['shares_from']})")
        h = [(y, x) for y, x in v["pe_hist"] if x is not None]
        if h:
            out.append(f"P/E ย้อนหลัง ({pe_note(v)}): " + ", ".join(f"{y} {x:.1f}" for y, x in h))
    else:
        out.append("ราคา: ไม่มีข้อมูลราคาในรอบนี้ จึงไม่มีกราฟราคาและตัวคูณมูลค่า")
    return out


def _sources(c, years, keys):
    ids = []
    for y in years:
        for k in keys:
            cell = c["years"][y].get(k)
            if isinstance(cell, dict) and cell["src"] not in ids:
                ids.append(cell["src"])
    real = [i for i in ids if i != "calc"]
    names = [f"{c['sources'][i].get('short') or c['sources'][i]['name']} {iso_thai(c['sources'][i]['date'])}" for i in real]
    return "ที่มา: " + ", ".join(names) + (" คำนวณต่อเองบางส่วน" if "calc" in ids else "")


def _figure(name, title, svg, note, charts, extra=""):
    charts.append((name, svg))
    return f"<figure><h3>{esc(title)}</h3>{svg}{extra}<small>{esc(note)}</small></figure>"


def _change(seq, up="เพิ่ม", down="ลด"):
    """Finding for a chart title from [(year, value)], in words."""
    (y0, a), (y1, b) = seq[0], seq[-1]
    n = int(y1) - int(y0)
    if a > 0 and b > 0:
        r = b / a - 1
        return f"{'ทรงตัว' if abs(r) < 0.03 else (up if r > 0 else down) + f' {abs(r):.0%}'} ใน {n} ปี"
    return f"จากติดลบเป็นบวกใน {n} ปี" if a <= 0 < b else f"พลิกเป็นติดลบในปี {y1}" if b < 0 < a else "ยังติดลบ"


def charts_html(c, m, charts):
    ys = sorted(m)[-10:]
    cur, figs, flat = c["currency"], [], []
    seq = lambda k: [(y, m[y][k]) for y in ys if m[y][k] is not None]

    def money(k, name, title):
        s = seq(k)
        if len(s) < 2:
            flat.append(f"{title}: มีข้อมูล {len(s)} ปี ยังดูแนวโน้มไม่ได้")
            return
        v = [x for _, x in s]
        if min(v) > 0 and (max(v) - min(v)) / max(v) < 0.05:
            flat.append(f"{title}แทบไม่เปลี่ยน อยู่ระหว่าง {compact(min(v), scale_for(v)[0])} ถึง {compact(max(v), scale_for(v)[0])} {scale_for(v)[1]}{cur} ({s[0][0]} ถึง {s[-1][0]})")
            return
        d, unit = scale_for(v)
        head = f"{title}{_change(s)}"
        svg = page.bars(ys, [(title, "a", [m[y][k] for y in ys])], head, lambda q: compact(q, d))
        figs.append(_figure(name, head, svg, f"{unit}{cur} ต่อปีบัญชี · {_sources(c, ys, [k])}", charts))

    money("revenue", "revenue", "รายได้")
    money("net_income", "net-income", "กำไรสุทธิ")
    margins = [(n, cl, [m[y][k] for y in ys]) for n, cl, k in
               (("ขั้นต้น", "a", "gross_margin"), ("ดำเนินงาน", "b", "op_margin"), ("สุทธิ", "c", "net_margin")) if len(seq(k)) >= 2]
    if margins:
        k, w = ("op_margin", "อัตรากำไรดำเนินงาน") if len(seq("op_margin")) >= 2 else ("net_margin", "อัตรากำไรสุทธิ")
        s = seq(k)
        gap = (s[-1][1] - s[0][1]) * 100
        head = f"{w}{'ทรงตัว' if abs(gap) < 1 else 'เพิ่ม' if gap > 0 else 'ลด'}" + ("" if abs(gap) < 1 else f" {abs(gap):.1f} จุด") + f" เหลือ {pct(s[-1][1])}" * (gap <= -1) + f" เป็น {pct(s[-1][1])}" * (gap >= 1) + f" ที่ {pct(s[-1][1])}" * (abs(gap) < 1) + f" (ถึงปี {s[-1][0]})" * (s[-1][0] != ys[-1])
        figs.append(_figure("margins", head, page.lines(ys, margins, head, lambda q: pct(q)), f"เปอร์เซ็นต์ของรายได้ · {_sources(c, ys, ['revenue', 'gross_profit', 'operating_income', 'net_income'])}", charts))
    both = [y for y in ys if m[y]["fcf"] is not None and m[y]["net_income"] is not None]
    if len(both) >= 2:
        f, p = sum(m[y]["fcf"] for y in both), sum(m[y]["net_income"] for y in both)
        d, unit = scale_for([m[y][k] for y in both for k in ("fcf", "net_income")])
        head = f"เงินสดหลัง capex รวม {len(both)} ปี เท่ากับ {f / p:.0%} ของกำไร" if p > 0 else "กำไรรวมติดลบ จึงเทียบเงินสดกับกำไรไม่ได้"
        svg = page.bars(both, [("กำไรสุทธิ", "a", [m[y]["net_income"] for y in both]), ("เงินสดหลัง capex", "b", [m[y]["fcf"] for y in both])], head, lambda q: compact(q, d))
        figs.append(_figure("cash", head, svg, f"{unit}{cur} ต่อปีบัญชี · {_sources(c, both, ['net_income', 'ocf', 'capex'])}", charts))
    else:
        flat.append("เงินสดหลัง capex: แหล่งข้อมูลมีไม่พอ จึงยังเทียบกับกำไรไม่ได้")
    ret = [(n, cl, [m[y][k] for y in ys]) for n, cl, k in (("ROE", "a", "roe"), ("ROIC", "b", "roic")) if len(seq(k)) >= 2]
    if ret:
        k = "roe" if len(seq("roe")) >= 2 else "roic"
        s = seq(k)
        head = f"{k.upper()} อยู่ระหว่าง {pct(min(x for _, x in s), 0)} ถึง {pct(max(x for _, x in s), 0)}"
        figs.append(_figure("returns", head, page.lines(ys, ret, head, lambda q: pct(q)), ("ROE ใช้ส่วนผู้ถือหุ้นเฉลี่ยต้นปีกับปลายปี ปีแรกจึงไม่มีค่า · " if len(seq("roe")) >= 2 else "ROIC คือกำไรดำเนินงานหลังภาษีหารเงินทุนสุทธิปลายปี · ") + f"{_sources(c, ys, ['net_income', 'equity', 'operating_income'])}", charts))
    if no_equity(m, cur):
        flat.append(f"ROE กับ P/B คิดไม่ได้ เพราะ{no_equity(m, cur)}")
    s = seq("net_debt")
    if len(s) >= 2:
        d, unit = scale_for([x for _, x in s])
        a, b = s[0][1], s[-1][1]
        if all(x < 0 for _, x in s):  # net cash: draw it upward, so a good sign does not look like a loss
            head = "มีเงินสดมากกว่าหนี้ทุกปี" + ("ที่มีข้อมูล" if len(s) < len(ys) else "")
            name, sign, note = "เงินสดหักหนี้", -1, "เงินสดหักหนี้"
        else:
            head = f"หนี้สุทธิ{_change(s)}" if a > 0 and b > 0 else f"ปี {s[-1][0]} " + ("มีเงินสดมากกว่าหนี้" if b < 0 else "มีหนี้มากกว่าเงินสด")
            name, sign, note = "หนี้สุทธิ", 1, "หนี้หักเงินสด" + (" ค่าติดลบคือเงินสดมากกว่าหนี้" if any(x < 0 for _, x in s) else "")
        svg = page.bars(ys, [(name, "a", [None if m[y]["net_debt"] is None else sign * m[y]["net_debt"] for y in ys])], head, lambda q: compact(q, d))
        figs.append(_figure("net-debt", head, svg, f"{unit}{cur} {note} · {_sources(c, ys, ['debt', 'cash'])}", charts))
    s = seq("dps")
    if len(s) >= 2:
        head = f"ปันผลต่อหุ้น{_change(s)}"
        svg = page.bars(ys, [("ปันผลต่อหุ้น", "a", [m[y]["dps"] for y in ys])], head, lambda q: f"{q:,.2f}")
        figs.append(_figure("dividends", head, svg, f"{cur} ต่อหุ้น · {_sources(c, ys, ['dps', 'dividends_paid', 'shares'])}", charts))
    s = [(y, x) for y, x in seq("shares") if x]
    if len(s) >= 2:
        r = s[-1][1] / s[0][1] - 1
        a, b = f"{s[0][1] / 1e6:,.0f}", f"{s[-1][1] / 1e6:,.0f}"
        move = f"ไม่เปลี่ยน อยู่ที่ {b}" if a == b else f"{'แทบไม่เปลี่ยน' if abs(r) < 0.005 else ('เพิ่ม' if r > 0 else 'ลด') + f' {abs(r):.1%}'} จาก {a} เป็น {b}"
        flat.append(f"จำนวนหุ้น{move} ล้านหุ้น ({s[0][0]} ถึง {s[-1][0]})")
    return figs, flat


def price_html(c, bars, source, asof, notes, charts):
    cur, tabs, panels = c["currency"], [], []
    options = [("1", "1 ปี"), ("3", "3 ปี"), ("5", "5 ปี"), ("10", "10 ปี"), ("all", "ทั้งหมด")]
    built = []
    for key, name in options:
        part, full = (bars, True) if key == "all" else px.last_n_years(bars, int(key))
        if key != "all" and not full:
            continue
        built.append((key, name, part))
    if len(built) > 1 and built[-2][2][0]["date"] == bars[0]["date"]:
        built.pop()
    first = next((k for k, _, _ in built if k == "5"), built[-1][0])
    for key, name, part in built:
        draw = part if len(part) <= 270 else px.weekly(part)
        a, b = part[0], part[-1]
        head = f"ราคา{'ขึ้น' if b['close'] >= a['close'] else 'ลง'} {abs(b['close'] / a['close'] - 1):.0%} จาก {fmt(a['close'])} เป็น {fmt(b['close'])} {cur}"
        lo, hi = min(q["close"] for q in draw), max(q["close"] for q in draw)
        h, top, bot, left, right = 230, 16, 204, 4, page.W - 50
        pad = (hi - lo) * 0.05 or 1
        t0, t1 = draw[0]["date"].toordinal(), draw[-1]["date"].toordinal()
        x = lambda d: left + (right - left) * (d.toordinal() - t0) / max(t1 - t0, 1)
        y = lambda p: top + (hi + pad - p) / (hi - lo + 2 * pad) * (bot - top)
        body = []
        for lv in (hi, lo):
            body.append(f'<line class="dash" x1="{left}" x2="{right}" y1="{y(lv):.1f}" y2="{y(lv):.1f}"/><text class="t2" x="{right + 5}" y="{y(lv) + 4:.1f}">{fmt(lv, 0 if lv >= 1000 else 2)}</text>')
        body.append('<path class="ink line" d="' + "".join(f"{'L' if i else 'M'}{x(q['date']):.1f},{y(q['close']):.1f}" for i, q in enumerate(draw)) + '"/>')
        yl = y(b["close"])
        if min(abs(yl - y(hi)), abs(yl - y(lo))) > 13:
            body.append(f'<text class="t1" x="{right + 9}" y="{yl + 4:.1f}">{fmt(b["close"], 0 if b["close"] >= 1000 else 2)}</text>')
        body.append(f'<circle class="hot" cx="{x(b["date"]):.1f}" cy="{yl:.1f}" r="5" stroke="#101418" stroke-width="1.2"/>')
        for d, anchor in ((draw[0]["date"], "start"), (draw[-1]["date"], "end")):
            body.append(f'<text class="t2" x="{x(d):.1f}" y="{h - 6}" text-anchor="{anchor}">{page.THAI_MONTHS[d.month - 1]} {d.year}</text>')
        svg = page._svg(h, "".join(body), head)
        charts.append((f"price-{key}y" if key != "all" else "price-all", svg))
        pts = [[round(x(q["date"]), 1), f"{thai_date(q['date'])} ปิด {fmt(q['close'])} {cur}"] for q in draw]
        tabs.append(f'<button type="button" data-show="r{key}" aria-pressed="{"true" if key == first else "false"}">{name}</button>')
        panels.append(f'<div data-panel="r{key}" data-points="{page.points_attr(pts)}"{"" if key == first else " hidden"}><h3>{esc(head)}</h3>{svg}<div class="read">แตะที่กราฟเพื่ออ่านราคาแต่ละวัน</div></div>')
    note = f"ราคาปิด ไม่รวมปันผล เส้นประคือจุดสูงสุดกับต่ำสุดของช่วง · ที่มา: {source} ดึงเมื่อ {iso_thai(asof)}"
    more = "".join(f"<small>{esc(n)}</small>" for n in notes)
    return f'<div class="tabs">{"".join(tabs)}</div>{"".join(panels)}<small>{esc(note)}</small>{more}'


def links(c):
    """Pages the user opens by hand. Neither site allows automated reading."""
    t = c["ticker"]
    if c["market"] == "TH":
        j, s = f"bkk:{t.lower()}", f"quote/bkk/{t.upper()}/financials/"
    elif c["market"] == "HK":
        j, s = f"hkg:{t.zfill(4)}", f"quote/hkg/{t.zfill(4)}/financials/"
    else:
        j, s = None, f"stocks/{t.lower()}/financials/"
    out = [f'<a href="https://stockanalysis.com/{esc(s)}">งบของ {esc(t)} ใน StockAnalysis</a>']
    if j:
        out.insert(0, f'<a href="https://www.jitta.com/stock/{esc(j)}">{esc(t)} ใน Jitta</a>')
    return " และ ".join(out)


def table(c, m):
    ys = sorted(m)
    rows = []
    for k, label in st.FIELDS.items():
        v = [m[y][k] for y in ys]
        if all(x is None for x in v):
            continue
        if k in st.PER_SHARE:
            d, unit, show = 1, f"{c['currency']}", lambda x: f"{x:,.2f}"
        elif k == "shares":
            d, unit, show = 1e6, "ล้านหุ้น", lambda x: f"{x / 1e6:,.0f}"
        else:
            d, unit = 1e6, "ล้าน"
            show = lambda x: f"{x / 1e6:,.0f}"
        rows.append(f"<tr><td>{esc(label)}<small>{esc(unit)}</small></td>" + "".join(
            f'<td class="gap">ไม่มี</td>' if x is None else f"<td>{show(x)}</td>" for x in v) + "</tr>")
    return '<div class="scroll"><table><thead><tr><th>' + esc(c["currency"]) + "</th>" + "".join(f"<th>{y}</th>" for y in ys) + "</tr></thead><tbody>" + "".join(rows) + "</tbody></table></div>"


def read_analysis(path):
    with open(path, encoding="utf-8") as f:
        a = json.load(f)
    need = {"headline": str, "strengths": list, "concerns": list, "tradeoff": str, "check_next": list}
    for k, t in need.items():
        if not isinstance(a.get(k), t) or not a[k]:
            raise ValueError(f"analysis.json needs {k} ({t.__name__})")
    page.no_advice(a)
    return a


def build(c, bars, notes, analysis, source, asof, out):
    m = metrics(c)
    v = valuation(c, m, bars)
    ys, cur, charts = sorted(m), c["currency"], []
    figs, flat = charts_html(c, m, charts)
    b = [f"<h1>{esc(analysis['headline'])}</h1>",
         f"<p class=\"soft\">{esc(c['name'])} ({esc(c['ticker'])}) {MARKET.get(c['market'], '')} งบปี {ys[0]} ถึง {ys[-1]}</p>"]
    if v:
        b.append(f"<div class=\"key\">{fmt(v['price'])} {esc(cur)}</div><p>ราคาปิด {thai_date(v['date'])}</p>")
        b.append(price_html(c, bars, source, asof, notes, charts))
    else:
        b.append('<p><strong>ยังไม่มีราคาหุ้น</strong> รอบนี้ไม่มีแหล่งราคาที่ดึงได้ หน้านี้จึงมีเฉพาะงบ และไม่มีตัวคูณมูลค่า</p>')
    b.append("<h2>สิ่งที่ตัวเลขบอก</h2><div class=\"grid\"><section><h3>จุดแข็ง</h3><ul>" + "".join(f"<li>{esc(x)}</li>" for x in analysis["strengths"])
             + "</ul></section><section><h3>จุดที่ต้องระวัง</h3><ul>" + "".join(f"<li>{esc(x)}</li>" for x in analysis["concerns"]) + "</ul></section></div>"
             + f"<p>{esc(analysis['tradeoff'])}</p>")
    b.append(f'<h2>งบย้อนหลัง {len(ys)} ปี</h2><div class="grid">{"".join(figs)}</div>')
    if flat:
        b.append('<ul class="facts">' + "".join(f"<li>{esc(x)}</li>" for x in flat) + "</ul>")
    if v:
        b.append(f"<h2>ราคาเทียบกับงบปี {v['year']}</h2>")
        hist = v["pe_hist"][-10:]
        if sum(x is not None for _, x in hist) >= 3 and v["pe"]:
            seen = [x for _, x in hist[:-1] if x is not None]
            pos = "สูงกว่าช่วงเดียวกันของทุกปีที่มีข้อมูล" if v["pe"] > max(seen) else "ต่ำกว่าช่วงเดียวกันของทุกปีที่มีข้อมูล" if v["pe"] < min(seen) else f"อยู่ในช่วงเดิม {min(seen):.1f} ถึง {max(seen):.1f} เท่า"
            head = f"P/E ตอนนี้ {v['pe']:.1f} เท่า {pos}"
            svg = page.bars([y for y, _ in hist], [("P/E", "a", [x for _, x in hist])], head, lambda q: f"{q:.1f}", highlight=len(hist) - 1)
            b.append('<div class="grid">' + _figure("pe", head, svg, f"{pe_note(v)} แท่งเหลืองใช้กำไรปี {v['year']} ยังไม่รวมไตรมาสหลังจากนั้น", charts) + "<div>")
        else:
            b.append("<div><div>")
        rows = [("P/E", f"{v['pe']:.1f} เท่า" if v["pe"] else "คิดไม่ได้"), ("P/B", f"{v['pb']:.2f} เท่า" if v["pb"] else "คิดไม่ได้" + (f" เพราะ{no_equity(m, cur)}" if no_equity(m, cur) else "")),
                ("เงินสดหลัง capex ต่อมูลค่าตลาด", pct(v["fcf_yield"])), ("ปันผลต่อราคา", pct(v["div_yield"]))]
        b.append('<ul class="facts">' + "".join(f"<li>{esc(k)}: <strong>{esc(x)}</strong></li>" for k, x in rows) + "</ul><small>"
                 + esc(f"ทุกตัวใช้กำไรและเงินสดปีล่าสุดตามงบ มูลค่าตลาดใช้{v['shares_from']} ไม่มีการคาดการณ์อนาคต") + "</small></div></div>")
    b.append("<h2>สิ่งที่ควรเช็กต่อ</h2><ul>" + "".join(f"<li>{esc(x)}</li>" for x in analysis["check_next"]) + "</ul>")
    b.append(f"<details><summary>ตัวเลขทั้งหมดในงบ</summary>{table(c, m)}</details>")
    src = "".join(f"<li>{esc(s['name'])}, {iso_thai(s['date'])}" + (f", ยื่นหรืออัปเดตล่าสุด {esc(iso_thai(s['filed']))}" if s.get("filed") else "") + (f", หน้า {esc(s['page'])}" if s.get("page") else "") + "</li>"
                  for k, s in c["sources"].items() if k != "calc" and (v and (c.get("shares_now") or {}).get("src") == k or any(isinstance(z, dict) and z["src"] == k for r in c["years"].values() for z in r.values())))
    if v:
        src += f"<li>ราคา: {esc(source)}, {iso_thai(asof)}</li>"
    diff = "".join(f"<li>แหล่งข้อมูลไม่ตรงกัน {esc(x)}</li>" for x in c.get("differences", []))
    b.append(f"<h2>ที่มา</h2><ul>{src}{diff}</ul><p>เปิดเทียบเองได้ที่ {links(c)} ข้อกำหนดของ StockAnalysis กับ Jitta ไม่ให้โปรแกรมดึงข้อมูล ตัวเลขในหน้านี้จึงไม่ได้มาจากที่นั่น</p>"
             "<p class=\"soft\">หน้านี้สรุปข้อมูล ไม่ใช่คำแนะนำให้ซื้อหรือขาย</p>")
    os.makedirs(out, exist_ok=True)
    title = f"งบและราคาหุ้น {c['ticker']}"
    search = f"Value-investing page for the stock {c['ticker']}: yearly statement trends, price history with range buttons, valuation against its own past, and sources. In Thai, charts on white with one yellow price tag."
    with open(os.path.join(out, "index.html"), "w", encoding="utf-8") as f:
        f.write(page.shell(title, search, "\n".join(b)))
    for name, svg in charts:
        with open(os.path.join(out, f"{c['ticker']}-{name}.svg"), "w", encoding="utf-8") as f:
            f.write(page.standalone(svg))
    return [n for n, _ in charts]


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("mode", choices=["facts", "build"])
    p.add_argument("--company", required=True)
    p.add_argument("--prices"), p.add_argument("--price-source"), p.add_argument("--price-asof")
    p.add_argument("--analysis"), p.add_argument("--out")
    a = p.parse_args(argv)
    try:
        c = st.load(a.company)
        stop, note = st.check(c)
        if stop:
            print("\n".join("STOP " + x for x in stop), file=sys.stderr)
            return 1
        data = px.load(a.prices, c["market"]) if a.prices else {"bars": [], "notes": []}
        if a.mode == "facts":
            m = metrics(c)
            print("\n".join(note + data["notes"] + facts(c, m, valuation(c, m, data["bars"]))))
            return 0
        if not (a.analysis and a.out) or (a.prices and not (a.price_source and a.price_asof)):
            p.error("build needs --analysis and --out, and a price file needs --price-source and --price-asof")
        names = build(c, data["bars"], note + data["notes"], read_analysis(a.analysis), a.price_source, a.price_asof, a.out)
        print(f"wrote {a.out}/index.html and {len(names)} SVG charts: {', '.join(names)}")
        return 0
    except (ValueError, OSError, KeyError) as e:
        print(f"STOP {type(e).__name__}: {e}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
