#!/usr/bin/env python3
"""Count Elliott waves by rule, and always return more than one reading when there is one.

A count is a judgement. This file makes it repeatable: it tries every way to label the
swing points of the last few years, throws out each one that breaks a hard rule, and
ranks the rest by how close they come to the usual Fibonacci proportions. The score is a
measure of fit, not a probability. Diagonals, truncated fifths, triangles and combined
corrections are not counted. Standard library only.
"""
import math

import indicators as ind

NAMES = ["1", "2", "3", "4", "5", "A", "B", "C", "รอบใหม่"]


def _fit(v, lo, best_lo, best_hi, hi):
    """1 inside the best zone, falling to 0 at the outer limits."""
    if best_lo <= v <= best_hi:
        return 1.0
    if v < best_lo:
        return max(0.0, (v - lo) / (best_lo - lo))
    return max(0.0, (hi - v) / (hi - best_hi))


def _legs_ok(pts, chosen):
    """Every leg must run from one extreme to the other of the swings it spans."""
    for a, b in zip(chosen, chosen[1:]):
        inside = [q["p"] for q in pts[a:b + 1]]
        if {min(inside), max(inside)} != {pts[a]["p"], pts[b]["p"]}:
            return False
    return True


def rules_broken(p, up, kind="impulse"):
    """Hard rules, checked on the prices of the labelled points. Returns the first one broken."""
    s = 1 if up else -1
    v = [s * math.log(x) for x in p]
    m = len(p) - 1
    if kind == "abc":  # p0 is the end of the earlier move; up = direction of the correction
        if m >= 2 and v[2] < v[0]:
            return "คลื่น B เกินจุดเริ่มของ A"
        if m >= 4 and v[3] <= v[1]:
            return "คลื่น C ไปไม่เกินคลื่น A"
        return None
    if m >= 2 and v[2] <= v[0]:
        return "คลื่น 2 ย่อเกินจุดเริ่มของคลื่น 1"
    if m >= 4 and v[3] <= v[1]:
        return "คลื่น 3 ไปไม่เกินปลายคลื่น 1"
    if m >= 4 and v[4] <= v[1]:
        return "คลื่น 4 ทับเขตคลื่น 1"
    if m >= 6 and v[5] <= v[3]:
        return "คลื่น 5 ไปไม่เกินปลายคลื่น 3"
    if m >= 5:
        w1, w3, w5 = v[1] - v[0], v[3] - v[2], v[5] - v[4]
        if w3 < w1 and w3 < w5:
            return "คลื่น 3 สั้นที่สุด"
    if m >= 7 and v[7] > v[5]:
        return "คลื่น B เกินปลายคลื่น 5"
    if m >= 8 and v[8] <= v[0]:
        return "การปรับฐานย่อเกินทั้งขา"
    if m >= 9 and v[8] >= v[6]:
        return "คลื่น C ไปไม่เกินคลื่น A"
    return None


def _score(p, idx, kind, share_time, share_range):
    v = [math.log(x) for x in p]
    leg = [abs(b - a) for a, b in zip(v, v[1:])]
    m = len(leg)
    f = []
    if kind == "impulse":
        if m >= 2:
            f.append(_fit(leg[1] / leg[0], 0.1, 0.45, 0.68, 1.0))
        if m >= 4:
            f.append(_fit(leg[2] / leg[0], 0.6, 1.3, 2.7, 5.0))
            f.append(_fit(leg[3] / leg[2], 0.05, 0.2, 0.5, 0.9))
            f.append(1.0 if abs(leg[1] / leg[0] - leg[3] / leg[2]) >= 0.15 else 0.4)
        if m >= 6:
            f.append(_fit(leg[4] / leg[0], 0.2, 0.55, 1.7, 3.5))
        if m >= 7:
            f.append(_fit(leg[6] / leg[5], 0.1, 0.35, 0.9, 1.05))
        if m >= 9:
            f.append(_fit(leg[7] / leg[5], 0.4, 0.6, 1.7, 3.0))
    else:
        if m >= 2:
            f.append(_fit(leg[1] / leg[0], 0.1, 0.35, 0.9, 1.05))
        if m >= 4:
            f.append(_fit(leg[2] / leg[0], 0.4, 0.6, 1.7, 3.0))
    days = [b - a for a, b in zip(idx, idx[1:])]
    done = days[:-1] or days  # the open leg may be young
    f.append(min(1.0, min(done) / (0.2 * sorted(done)[len(done) // 2] or 1)))
    shape = sum(f) / len(f)
    tested = min(m, 5) / 5 if kind == "impulse" else min(m, 4) / 5
    return shape * (0.55 + 0.45 * tested) * (0.5 + 0.25 * min(1, share_time / 0.5) + 0.25 * min(1, share_range / 0.7))


def _describe(pts, chosen, kind, up, score, bars):
    p = [pts[c]["p"] for c in chosen]
    idx = [pts[c]["i"] for c in chosen]
    m = len(p) - 1
    s = 1 if up else -1
    names = NAMES[:m] if kind == "impulse" else (["A", "B", "C", "รอบใหม่"])[:m]
    now = names[-1]
    if kind == "impulse":
        stop_at = {2: 0, 3: 2, 4: 1, 5: 4, 6: 5, 7: 5, 8: 7, 9: 8}[m]
        trend = up
    else:
        stop_at = {2: 0, 3: 2, 4: 3}[m]
        trend = not up  # the correction runs against the larger trend
    # which side of the stop is wrong: the open leg may not close back through it
    last_up = (m % 2 == 1) == up
    wrong_below = p[stop_at] < p[-1] if stop_at != m else last_up
    # the larger direction the count points to, past any small wave that comes first
    after = {"1": trend, "2": trend, "3": trend, "4": trend, "5": not trend, "A": not trend, "B": not trend,
             "C": trend, "รอบใหม่": trend}[now]
    zones = []
    ln = lambda a, b: abs(math.log(p[b]) - math.log(p[a]))
    step = lambda base, size, sign: p[base] * math.exp(sign * size)
    if kind == "impulse":
        if m == 3:
            zones = [(f"{r:g} เท่าของคลื่น 1", step(2, r * ln(0, 1), s)) for r in (1, 1.618, 2.618)]
        elif m in (2, 4):
            zones = [(f"ย่อ {r:.1%} ของคลื่น {m - 1}", step(m - 1, r * ln(m - 2, m - 1), -s)) for r in ((0.5, 0.618) if m == 2 else (0.236, 0.382, 0.5))]
        elif m == 5:
            zones = [(f"{r:g} เท่าของคลื่น 1", step(4, r * ln(0, 1), s)) for r in (0.618, 1, 1.618)]
        elif m == 8:
            zones = [(f"{r:g} เท่าของคลื่น A", step(7, r * ln(5, 6), -s)) for r in (0.618, 1, 1.618)]
    elif m == 3:
        zones = [(f"{r:g} เท่าของคลื่น A", step(2, r * ln(0, 1), s)) for r in (0.618, 1, 1.618)]
    # the furthest the open leg itself may run before a rule breaks
    limit = None
    if kind == "impulse" and m == 5 and ln(2, 3) < ln(0, 1):
        limit = (step(4, ln(2, 3), s), "คลื่น 3 จะสั้นที่สุด")
    elif kind == "impulse" and m in (6, 8):
        limit = (p[0], "การปรับฐานจะเลยจุดเริ่มของทั้งขา")
    far = 1 if last_up else -1
    zones = [(a, z) for a, z in zones if far * (z - p[-1]) > 0 and abs(math.log(z / p[-1])) < 0.5
             and (limit is None or far * (limit[0] - z) > 0)
             and rules_broken(p[:-1] + [z], up, kind) is None][:2]
    return {"kind": kind, "up": up, "now": now, "names": names, "score": score, "points": [dict(pts[c]) for c in chosen],
            "stop": p[stop_at], "wrong_below": wrong_below, "after_up": after, "last_up": last_up, "zones": zones, "limit": limit,
            "from": bars[idx[0]]["date"], "key": (kind, up, now)}


def count(bars, scales=(3, 4, 6, 8, 11, 15)):
    """Return (main, alternative). Either may be None when no reading passes the rules."""
    base = ind.typical_move(bars)
    if not base:
        return None, None
    lo, hi = min(b["low"] for b in bars), max(b["high"] for b in bars)
    whole = math.log(hi / lo) or 1
    found = []
    for k in scales:
        pts = ind.swings(bars, k * base)[-17:]
        n = len(pts)
        if n < 3:
            continue

        def walk(chosen, kind, up):
            if len(chosen) > 1 and rules_broken([pts[c]["p"] for c in chosen], up, kind):
                # a rule about the open leg can only be judged once it ends, except these:
                return
            if chosen[-1] == n - 1:
                m = len(chosen) - 1
                if m >= 2:
                    p, idx = [pts[c]["p"] for c in chosen], [pts[c]["i"] for c in chosen]
                    sc = _score(p, idx, kind, (len(bars) - idx[0]) / len(bars), math.log(max(p) / min(p)) / whole)
                    found.append((sc, chosen, kind, up, pts))
                return
            if len(chosen) - 1 >= (9 if kind == "impulse" else 4):
                return
            for step in (1, 3, 5):
                nxt = chosen[-1] + step
                if nxt < n and _legs_ok(pts, [chosen[-1], nxt]):
                    walk(chosen + [nxt], kind, up)

        for start in range(n - 2):
            up = pts[start]["k"] == "L"
            walk([start], "impulse", up)
            before = [q["p"] for q in pts[:start + 1]]
            if pts[start]["p"] == (min(before) if up else max(before)):  # a correction starts at an extreme
                walk([start], "abc", up)
    found.sort(key=lambda f: -f[0])
    if not found:
        return None, None
    make = lambda f: _describe(f[4], f[1], f[2], f[3], f[0], bars)
    main = make(found[0])
    other = None
    for f in found[1:]:
        d = make(f)
        if d["after_up"] != main["after_up"]:
            other = d
            break
    if other is None:
        other = next((d for d in map(make, found[1:]) if d["now"] != main["now"]), None)
    return main, other
