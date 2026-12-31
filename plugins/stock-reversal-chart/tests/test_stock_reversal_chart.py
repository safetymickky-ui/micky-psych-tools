"""Tests for stock-reversal-chart. All prices here are made up."""
import datetime as dt
import json
import os
import random
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.join(HERE, "..", "skills", "stock-reversal-chart")
SIBLING = os.path.join(HERE, "..", "..", "vi-stock-trends", "skills", "vi-stock-trends")
sys.path.insert(0, os.path.join(SKILL, "scripts"))
import chart_page as cp  # noqa: E402
import elliott  # noqa: E402
import indicators as ind  # noqa: E402
import signals as sg  # noqa: E402

LENS = {"sma": [20, 50, 200], "macd": [12, 26, 9], "rsi": 14}


def path(points, noise=0.004, seed=1):
    """Daily bars that walk through (day, price) points."""
    rnd, out, d, prev = random.Random(seed), [], dt.date(2024, 1, 1), points[0][1]
    for (n0, p0), (n1, p1) in zip(points, points[1:]):
        for i in range(n0, n1):
            c = (p0 + (p1 - p0) * (i - n0) / (n1 - n0)) * (1 + rnd.gauss(0, noise))
            out.append({"date": d, "open": prev, "high": max(prev, c) * 1.003, "low": min(prev, c) * 0.997, "close": c, "volume": 1})
            prev, d = c, d + dt.timedelta(days=1)
    return out


UP = [(0, 100), (60, 130), (90, 113), (190, 175), (230, 152), (300, 190)]


class Indicators(unittest.TestCase):
    def test_against_worked_values(self):
        self.assertEqual(ind.sma([1, 2, 3, 4], 2), [None, 1.5, 2.5, 3.5])
        self.assertEqual(ind.ema([1, 2, 3, 6], 3)[2:], [2.0, 4.0])
        self.assertEqual(ind.rsi(list(range(1, 30)))[-1], 100.0)
        self.assertEqual(ind.rsi([5] * 30)[-1], 50.0)
        # Wilder's published example, 14 days: first RSI 70.46, next 66.25 (rounded inputs)
        c = [44.34, 44.09, 44.15, 43.61, 44.33, 44.83, 45.10, 45.42, 45.84, 46.08, 45.89, 46.03, 45.61, 46.28, 46.28, 46.00]
        r = ind.rsi(c)
        self.assertAlmostEqual(r[14], 70.46, delta=0.1)
        self.assertAlmostEqual(r[15], 66.25, delta=0.1)

    def test_swings_alternate_and_last_is_open(self):
        s = ind.swings(path(UP, 0), 0.08)
        self.assertEqual([q["k"] for q in s], ["L", "H", "L", "H", "L", "H"])
        self.assertIsNone(s[-1]["seen"])
        self.assertTrue(all(q["seen"] > q["i"] for q in s[1:-1]))

    def test_a_lower_low_is_never_skipped(self):
        # up 15.5% from 100, then down to 99: 14.3% below the high, yet a new low
        s = ind.swings(path([(0, 130), (30, 100), (60, 115.5), (90, 99), (130, 140)], 0), 0.15)
        self.assertEqual(min(q["p"] for q in s if q["k"] == "L"), min(b["low"] for b in path([(0, 130), (30, 100), (60, 115.5), (90, 99), (130, 140)], 0)))


class Elliott(unittest.TestCase):
    def test_hard_rules(self):
        self.assertIsNone(elliott.rules_broken([100, 130, 113, 175, 152, 190], True))
        broken = {"คลื่น 2": [100, 130, 99], "คลื่น 4 ทับ": [100, 130, 113, 175, 128], "สั้นที่สุด": [100, 140, 125, 150, 141, 190]}
        for word, p in broken.items():
            self.assertIn(word, elliott.rules_broken(p, True))
            self.assertIn(word, elliott.rules_broken([10000 / v for v in p], False))  # the same falling

    def test_reads_a_textbook_pattern(self):
        cases = [(UP, "5", True, False), (UP + [(330, 165), (355, 178), (400, 150)], "C", True, True),
                 ([(0, 200), (60, 160), (90, 180), (190, 110), (230, 130), (300, 95)], "5", False, True)]
        for pts, wave, up, after in cases:
            main, alt = elliott.count(path(pts))
            self.assertEqual((main["now"], main["up"], main["after_up"]), (wave, up, after))
            self.assertNotEqual(alt["after_up"], main["after_up"])
            last = path(pts)[-1]["close"]
            self.assertTrue(last > main["stop"] if main["wrong_below"] else last < main["stop"])

    def test_every_count_on_random_walks_obeys_the_rules(self):
        for seed in range(25):
            rnd, p, bars, d = random.Random(seed), 50.0, [], dt.date(2023, 1, 2)
            for _ in range(700):
                o, p = p, p * (1 + rnd.gauss(0, 0.02))
                bars.append({"date": d, "open": o, "high": max(o, p) * 1.004, "low": min(o, p) * 0.996, "close": p, "volume": 1})
                d += dt.timedelta(days=1)
            for w in elliott.count(bars):
                if w:
                    self.assertIsNone(elliott.rules_broken([q["p"] for q in w["points"]], w["up"], w["kind"]))
                    self.assertTrue(p >= w["stop"] if w["wrong_below"] else p <= w["stop"], (seed, w["now"]))
                    if w["limit"]:
                        self.assertTrue(p <= w["limit"][0] if w["wrong_below"] else p >= w["limit"][0], (seed, w["now"]))
                    pts = [q["p"] for q in w["points"]]
                    for _, z in w["zones"]:
                        self.assertIsNone(elliott.rules_broken(pts[:-1] + [z], w["up"], w["kind"]))
                        self.assertTrue(z > pts[-1] if w["last_up"] else z < pts[-1])

    def test_what_comes_next_runs_against_the_open_wave(self):
        for kind, names in (("impulse", "12345ABC"), ("abc", "ABC")):
            for k, now in enumerate(names):
                for up in (True, False):
                    text = cp.what_next({"kind": kind, "up": up, "now": now})
                    leg_up = (k % 2 == 0) == up
                    first = min((text.find(w), w) for w in ("ขึ้น", "ลง") if w in text)[1]
                    self.assertEqual(first, "ลง" if leg_up else "ขึ้น", (kind, now, up, text))


class Signals(unittest.TestCase):
    def test_double_bottom_needs_a_close_above_the_middle(self):
        base = [(0, 150), (60, 100), (90, 118), (120, 100.5)]
        for tail, state in (([(135, 112)], "open"), ([(160, 135)], "ok"), ([(135, 110), (165, 85)], "failed")):
            bars = path(base + tail, 0.002)
            x = cp.analyse(bars, 3, {"sma": [5, 10, 20], "macd": [12, 26, 9], "rsi": 14})
            got = [s for b, s, t in cp.evidence(bars, x) if "Double bottom" in t]
            self.assertEqual(got, [state])

    def test_a_confirmed_pattern_says_when_price_crossed_back(self):
        bars = path([(0, 150), (60, 100), (90, 118), (120, 100.5), (150, 128), (170, 110)], 0.002)
        x = cp.analyse(bars, 3, {"sma": [5, 10, 20], "macd": [12, 26, 9], "rsi": 14})
        got = [(s, t) for b, s, t in cp.evidence(bars, x) if "Double bottom" in t]
        self.assertEqual([s for s, _ in got], ["back"])
        self.assertIn("กลับมาอยู่ใต้เส้นนี้แล้ว", got[0][1])

    def test_no_signal_is_dated_before_it_could_be_known(self):
        bars = path(UP + [(330, 165), (355, 178), (400, 150)], 0.01)
        full = sg.everything(bars, LENS)["events"]
        for cut in (200, 260, 320, 380):
            part = sg.everything(bars[:cut], LENS)
            # the threshold is a median over the data given, so compare the ones that do not use swings
            keep = lambda ev: [e for e in ev if e[0] in ("rsi_exit", "macd_cross", "sma_cross") and e[2] < cut]
            self.assertEqual(keep(part["events"]), keep(full))
            for s in part["shapes"]:
                self.assertTrue(s["done"] is None or s["done"] > s["pts"][-1]["i"])

    def test_wilson(self):
        lo, hi = sg.wilson(27, 46)
        self.assertAlmostEqual(lo, 0.443, places=3)
        self.assertAlmostEqual(hi, 0.717, places=3)


class Page(unittest.TestCase):
    def run_build(self, bars, reading="อ่านกราฟ"):
        with tempfile.TemporaryDirectory() as d:
            p, a, out = (os.path.join(d, n) for n in ("p.json", "a.json", "o"))
            for name, content in ((p, [{**b, "date": b["date"].isoformat()} for b in bars]), (a, {"headline": "หัวข้อ", "reading": [reading]})):
                with open(name, "w", encoding="utf-8") as f:
                    json.dump(content, f)
            code = cp.main(["build", "--prices", p, "--ticker", "T", "--currency", "THB", "--price-source", "ทดสอบ", "--price-asof", "วันนี้", "--analysis", a, "--out", out])
            if code:
                return code, ""
            with open(os.path.join(out, "index.html"), encoding="utf-8") as f:
                return code, f.read()

    def test_builds_and_shows_both_counts_and_their_stops(self):
        code, html = self.run_build(path(UP))
        self.assertEqual(code, 0)
        for text in ("Elliott หลัก", "Elliott สำรอง", "การนับนี้ผิดทันทีถ้าราคา", "Fibonacci"):
            self.assertIn(text, html)

    def test_refuses_close_only_short_data_and_advice(self):
        bars = path(UP)
        self.assertEqual(self.run_build([{**b, "high": None} for b in bars])[0], 2)
        self.assertEqual(self.run_build(bars[:100])[0], 2)
        self.assertEqual(self.run_build(bars, "ตอนนี้ควรเข้าซื้อ")[0], 2)


class SharedFiles(unittest.TestCase):
    def test_copies_match(self):
        if not os.path.isdir(SIBLING):
            self.skipTest("vi-stock-trends is not beside this plugin")
        for f in ("scripts/prices.py", "scripts/page.py", "references/data-sources.md"):
            with open(os.path.join(SKILL, f), "rb") as a, open(os.path.join(SIBLING, f), "rb") as b:
                self.assertEqual(a.read(), b.read(), f"{f} differs between the two plugins")


if __name__ == "__main__":
    unittest.main()
