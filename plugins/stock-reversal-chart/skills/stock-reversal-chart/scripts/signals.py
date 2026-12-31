#!/usr/bin/env python3
"""Reversal evidence on the latest bars, and how the same signals did before on this stock.

Every signal is dated by the day it could first be known, never by the day of the low or
high itself, so the past record has no look-ahead. Standard library only.
"""
import indicators as ind


def fib_levels(bars, base):
    """Retracement levels of the large swing the price is working on now, or None.

    If the price sits inside the last finished swing, that swing is used. Otherwise the
    swing still running is used, from its start to its furthest point so far.
    """
    now = bars[-1]["close"]
    for k in (8, 6, 4):
        pts = ind.swings(bars, k * base)
        if len(pts) < 2:
            continue
        a, b = pts[-2], pts[-1]
        if len(pts) >= 3 and 0 < (pts[-2]["p"] - now) / (pts[-2]["p"] - pts[-3]["p"]) < 1:
            a, b = pts[-3], pts[-2]
        span = b["p"] - a["p"]
        return {"a": a, "b": b, "levels": [(r, b["p"] - r * span) for r in (0.236, 0.382, 0.5, 0.618, 0.786)]}
    return None


def wilson(good, n, z=1.96):
    """95% interval for a share, usable with small counts."""
    p, d = good / n, 1 + z * z / n
    mid, half = (p + z * z / (2 * n)) / d, z * ((p * (1 - p) + z * z / (4 * n)) / n) ** 0.5 / d
    return mid - half, mid + half


def _pivot_pairs(pts, kind):
    same = [q for q in pts if q["k"] == kind]
    return list(zip(same, same[1:]))


def divergences(bars, pts, series, gap):
    """Price makes a further extreme while the indicator does not. (bull?, first, second)"""
    out = []
    for kind, bull in (("L", True), ("H", False)):
        for a, b in _pivot_pairs(pts, kind):
            x, y = series[a["i"]], series[b["i"]]
            if x is None or y is None or not 5 <= b["i"] - a["i"] <= 120:
                continue
            if bull and b["p"] < a["p"] and y > x + gap:
                out.append((True, a, b))
            if not bull and b["p"] > a["p"] and y < x - gap:
                out.append((False, a, b))
    return out


def shapes(bars, pts, base):
    """Double tops and bottoms, and head-and-shoulders, with the line that confirms them."""
    out, close = [], [b["close"] for b in bars]
    near = max(1.5 * base, 0.015)
    for n in range(2, len(pts)):
        a, mid, b = pts[n - 2], pts[n - 1], pts[n]
        if a["k"] != b["k"]:
            continue
        bull = a["k"] == "L"
        before = pts[n - 3]["p"] if n >= 3 else None
        came = before is not None and (before >= mid["p"] if bull else before <= mid["p"])
        if abs(b["p"] / a["p"] - 1) <= near and b["i"] - a["i"] >= 10 and came:
            out.append({"name": "Double bottom" if bull else "Double top", "bull": bull, "pts": [a, mid, b],
                        "line": lambda i, m=mid: m["p"], "worst": min(a["p"], b["p"]) if bull else max(a["p"], b["p"])})
        if n >= 4:
            s1, n1, head, n2, s2 = pts[n - 4:n + 1]
            far = head["p"] < min(s1["p"], s2["p"]) * (1 - base) if bull else head["p"] > max(s1["p"], s2["p"]) * (1 + base)
            if far and abs(s2["p"] / s1["p"] - 1) <= 2.5 * near:
                slope = (n2["p"] - n1["p"]) / (n2["i"] - n1["i"])
                out.append({"name": "Inverse head and shoulders" if bull else "Head and shoulders", "bull": bull,
                            "pts": [s1, n1, head, n2, s2], "line": lambda i, q=n1, m=slope: q["p"] + m * (i - q["i"]), "worst": head["p"]})
    for s in out:
        s["done"] = s["failed"] = None
        start = s["pts"][-1]["i"]
        for i in range(start + 1, min(len(bars), start + 61)):
            if (close[i] < s["worst"]) if s["bull"] else (close[i] > s["worst"]):
                s["failed"] = i
                break
            seen = s["pts"][-1]["seen"]
            if (close[i] > s["line"](i)) if s["bull"] else (close[i] < s["line"](i)):
                s["done"] = max(i, seen) if seen is not None else i
                break
        s["old"] = s["done"] is None and s["failed"] is None and len(bars) - 1 - start > 60
    return out


def crosses(a, b):
    """(index, crossed up?) wherever line a crosses line b."""
    out = []
    for i in range(1, len(a)):
        if None in (a[i], b[i], a[i - 1], b[i - 1]):
            continue
        if a[i - 1] <= b[i - 1] and a[i] > b[i]:
            out.append((i, True))
        elif a[i - 1] >= b[i - 1] and a[i] < b[i]:
            out.append((i, False))
    return out


def everything(bars, lens):
    close = [b["close"] for b in bars]
    base = ind.typical_move(bars)
    line, sig, hist = ind.macd(close, *lens["macd"])
    r = ind.rsi(close, lens["rsi"])
    s = {n: ind.sma(close, n) for n in lens["sma"]}
    pts = ind.swings(bars, 4 * base)
    ev = []  # (id, bull, bar index it was known)
    for a, b, i in ((r[i - 1], r[i], i) for i in range(1, len(r)) if None not in (r[i - 1], r[i])):
        if a < 30 <= b:
            ev.append(("rsi_exit", True, i))
        if a > 70 >= b:
            ev.append(("rsi_exit", False, i))
    for i, up in crosses(line, sig):
        if (line[i] < 0) == up:  # up-cross below zero, down-cross above zero: the reversal kind
            ev.append(("macd_cross", up, i))
    mid, slow = lens["sma"][-2:]
    for i, up in crosses(s[mid], s[slow]):
        ev.append(("sma_cross", up, i))
    div = {"rsi_div": divergences(bars, pts, r, 2.0),
           "macd_div": divergences(bars, pts, line, 0.0)}
    for k, found in div.items():
        for bull, _, b in found:
            if b["seen"] is not None:
                ev.append((k, bull, b["seen"]))
    sh = shapes(bars, pts, base)
    for q in sh:
        if q["done"] is not None:
            ev.append(("shape", q["bull"], q["done"]))
    return {"close": close, "base": base, "rsi": r, "macd": line, "signal": sig, "hist": hist, "sma": s, "pts": pts,
            "events": sorted(ev, key=lambda e: e[2]), "div": div, "shapes": sh}


LABEL = {"rsi_exit": ("RSI กลับขึ้นเหนือ 30", "RSI กลับลงใต้ 70"),
         "macd_cross": ("MACD ตัดขึ้นใต้เส้นศูนย์", "MACD ตัดลงเหนือเส้นศูนย์"),
         "sma_cross": ("SMA สั้นตัดขึ้นเหนือ SMA ยาว", "SMA สั้นตัดลงใต้ SMA ยาว"),
         "rsi_div": ("Bullish divergence กับ RSI", "Bearish divergence กับ RSI"),
         "macd_div": ("Bullish divergence กับ MACD", "Bearish divergence กับ MACD"),
         "shape": ("รูปแบบกลับตัวขึ้นที่ยืนยันแล้ว", "รูปแบบกลับตัวลงที่ยืนยันแล้ว")}


def record(x, ahead=60):
    """How often the price stood on the signal's side `ahead` trading days later, against any day."""
    c = x["close"]
    last = len(c) - ahead
    if last < 250:
        return [], None
    first = next((i for i, v in enumerate(x["signal"]) if v is not None), 0)
    rises = [c[i + ahead] > c[i] for i in range(first, last)]
    base_up = sum(rises) / len(rises)
    out = []
    for key in LABEL:
        for bull in (True, False):
            hits = [i for k, b, i in x["events"] if k == key and b == bull and first <= i < last]
            keep = []
            for i in hits:  # signals within the same stretch are one event, not several
                if not keep or i - keep[-1] >= 20:
                    keep.append(i)
            good = sum((c[i + ahead] > c[i]) == bull for i in keep)
            out.append({"key": key, "bull": bull, "n": len(keep), "good": good, "base": base_up if bull else 1 - base_up})
    return out, base_up
