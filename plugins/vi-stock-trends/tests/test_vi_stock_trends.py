"""Tests for vi-stock-trends. All figures here are made up."""
import datetime as dt
import json
import os
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.join(HERE, "..", "skills", "vi-stock-trends")
SIBLING = os.path.join(HERE, "..", "..", "stock-reversal-chart", "skills", "stock-reversal-chart")
sys.path.insert(0, os.path.join(SKILL, "scripts"))
import page  # noqa: E402
import prices as px  # noqa: E402
import statements as st  # noqa: E402
import vi_page as vp  # noqa: E402


def days(n, start=dt.date(2021, 1, 4)):
    out, d = [], start
    while len(out) < n:
        if d.weekday() < 5:
            out.append(d)
        d += dt.timedelta(days=1)
    return out


class Base(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)

    def file(self, name, content):
        p = os.path.join(self.dir.name, name)
        with open(p, "w", encoding="utf-8") as f:
            f.write(content if isinstance(content, str) else json.dumps(content, ensure_ascii=False))
        return p


class Prices(Base):
    def test_thai_csv_with_buddhist_years(self):
        p = self.file("a.csv", "ราคาย้อนหลัง BDMS\nวันที่,ราคาเปิด,ราคาสูงสุด,ราคาต่ำสุด,ราคาปิด,ปริมาณ (พันหุ้น)\n"
                               "30/12/2569,19.0,19.4,18.9,\"19.30\",\"1,200\"\n29/12/2569,18.8,19.1,18.7,19.0,900\n")
        d = px.load(p)
        self.assertEqual([b["date"] for b in d["bars"]], [dt.date(2026, 12, 29), dt.date(2026, 12, 30)])
        self.assertEqual(d["bars"][1]["close"], 19.3)
        self.assertTrue(d["ohlc"])

    def test_month_first_csv_and_ambiguous_dates(self):
        d = px.load(self.file("a.csv", "Date,Close\n12/29/2026,10\n12/30/2026,11\n"))
        self.assertEqual(d["bars"][0]["date"], dt.date(2026, 12, 29))
        self.assertFalse(d["ohlc"])
        with self.assertRaises(px.PriceError):
            px.load(self.file("b.csv", "Date,Close\n03/04/2026,10\n04/04/2026,11\n"))

    def test_a_day_still_trading_is_not_a_close(self):
        p = self.file("a.csv", "Date,Close\n12/29/2026,10\n12/30/2026,11\n12/31/2026,99\n")
        at = lambda h: dt.datetime(2026, 12, 31, h, tzinfo=dt.timezone.utc)
        for market, open_at, shut_at in (("US", 16, 22), ("TH", 9, 11), ("HK", 7, 9)):
            d = px.load(p, market, at(open_at))
            self.assertEqual(d["bars"][-1]["close"], 11.0)
            self.assertEqual(len(d["notes"]), 1)
            self.assertEqual(px.load(p, market, at(shut_at))["bars"][-1]["close"], 99.0)

    def test_saved_file_reads_back_the_same(self):
        p = self.file("a.csv", "Date,Open,High,Low,Close,Volume\n12/29/2025,9,11,8,10,5\n12/30/2025,10,12,9,11,6\n")
        out = os.path.join(self.dir.name, "s.json")
        self.assertEqual(px.main(["save", p, "--market", "US", "-o", out]), 0)
        self.assertEqual(px.load(out, "US")["bars"], px.load(p, "US")["bars"])

    def test_eodhd_inside_a_firecrawl_answer_with_split_and_dividend(self):
        rows = []
        for i, d in enumerate(days(10)):
            raw = 100.0 if i < 5 else 50.0             # 2-for-1 split on the sixth day
            adj = raw / 2 * 0.98 if i < 5 else raw * (0.98 if i < 8 else 1)  # and a 2% dividend on the ninth
            rows.append({"date": d.isoformat(), "open": raw, "high": raw, "low": raw, "close": raw, "adjusted_close": adj, "volume": 1})
        d = px.load(self.file("a.json", {"success": True, "data": {"alexandria": [{"provider": "eodhd", "data": rows}]}}))
        self.assertEqual({round(b["close"], 6) for b in d["bars"]}, {50.0})  # split removed, dividend kept
        self.assertTrue(any("แตกหรือรวมหุ้น" in n for n in d["notes"]))
        out = os.path.join(self.dir.name, "s.json")
        self.assertEqual(px.main(["save", os.path.join(self.dir.name, "a.json"), "--market", "TH", "-o", out]), 0)
        self.assertEqual(px.load(out, "TH")["notes"], d["notes"])  # the split is still told after saving

    def test_gaps_and_jumps_are_reported_not_filled(self):
        rows = [{"date": "2026-01-05", "close": 10}, {"date": "2026-01-06", "close": None}, {"date": "2026-02-20", "close": 30}]
        d = px.load(self.file("a.json", "Saved answer:\n" + json.dumps(rows)))
        self.assertEqual(len(d["bars"]), 2)
        self.assertEqual(len(d["notes"]), 3)


def company(**years):
    return {"ticker": "TEST", "market": "TH", "name": "Test", "currency": "THB", "unit": 1e6, "share_unit": 1e6,
            "sources": {"a": {"name": "งบทดสอบ", "date": "2026-02-01"}}, "years": years}


GOOD = {"src": "a", "revenue": 1000, "net_income": 100, "eps": 1.0, "shares": 100, "ocf": 150, "capex": -50, "dividends_paid": 60,
        "total_assets": 2000, "total_liabilities": 800, "equity": 1200, "cash": 100, "debt": 300, "operating_income": 140, "pretax": 125, "tax": 25}


class Statements(Base):
    def test_fmp_and_zero_that_means_not_reported(self):
        rows = [{"date": "2025-12-31", "fiscalYear": "2025", "period": "FY", "reportedCurrency": "USD", "revenue": 10, "grossProfit": 0,
                 "netIncome": 2, "epsDiluted": 1, "weightedAverageShsOutDil": 2, "commonDividendsPaid": -1, "capitalExpenditure": -3, "operatingCashFlow": 5}]
        c = st.from_fmp([self.file("i.json", rows)], "T", "US", "T", "2026-12-31")
        y = c["years"]["2025"]
        self.assertNotIn("gross_profit", y)
        self.assertEqual(y["capex"]["v"], 3)
        self.assertEqual(y["dps"], {"v": 0.5, "src": "calc"})

    def test_quarterly_answer_is_refused(self):
        with self.assertRaises(st.StatementError):
            st.from_fmp([self.file("i.json", [{"date": "2025-03-31", "period": "Q1", "revenue": 1}])], "T", "US", "T", "x")

    def test_eodhd_with_filter_keys_and_text_numbers(self):
        row = lambda **k: {"2025-12-31": {"date": "2025-12-31", "currency_symbol": "THB", **k}}
        answer = {"data": {"alexandria": [{"data": {
            "General": {"Name": "Test PCL", "CurrencyCode": "THB", "UpdatedAt": "2026-12-01"},
            "Financials::Income_Statement::yearly": row(totalRevenue="1000.00", netIncome="100.00", grossProfit=None),
            "Financials::Balance_Sheet::yearly": row(totalAssets="2000.00", totalLiab="800.00", totalStockholderEquity="1200.00", commonStockSharesOutstanding="50.00"),
            "Financials::Cash_Flow::yearly": row(totalCashFromOperatingActivities="150.00", capitalExpenditures="50.00", dividendsPaid="-60.00")}}]}}
        c = st.from_eodhd([self.file("f.json", answer)], "TEST", "TH", None, "2026-12-31")
        self.assertEqual(c["name"], "Test PCL")
        self.assertEqual(st.val(c, 2025, "eps"), 2.0)
        self.assertEqual(st.val(c, 2025, "dividends_paid"), 60)
        self.assertIsNone(st.val(c, 2025, "gross_profit"))
        self.assertEqual(st.check(c)[0], [])

    def test_check_catches_copying_errors(self):
        ok = st.load(self.file("a.json", company(**{"2024": GOOD, "2025": GOOD})))
        self.assertEqual(st.check(ok)[0], [])
        for change in ({"total_assets": 3000}, {"total_assets": 2600, "minority": 0}, {"eps": 1.2}, {"revenue": 1000000}):
            c = st.load(self.file("b.json", company(**{"2024": GOOD, "2025": {**GOOD, **change}})))
            self.assertTrue(st.check(c)[0], change)

    def test_source_and_field_names_are_required(self):
        for bad in ({"src": "zzz", "revenue": 1}, {"src": "a", "sales": 1}):
            with self.assertRaises(st.StatementError):
                st.load(self.file("a.json", company(**{"2025": bad})))

    def test_merge_uses_the_filing_and_lists_differences(self):
        a = st.load(self.file("a.json", company(**{"2025": {k: v for k, v in GOOD.items() if k != "ocf"}})))
        b = st.load(self.file("b.json", company(**{"2025": {**GOOD, "revenue": 1100}, "2024": GOOD})))
        c, diffs = st.merge(a, b)
        self.assertEqual(st.val(c, 2025, "revenue"), 1100e6)
        self.assertEqual(st.val(c, 2025, "ocf"), 150e6)
        self.assertEqual(sorted(c["years"]), ["2024", "2025"])
        self.assertEqual(len(diffs), 1)


    def test_dropped_line_is_not_shown(self):
        row = {"date": "2025-12-31", "fiscalYear": "2025", "period": "FY", "reportedCurrency": "USD", "revenue": 10, "grossProfit": 4}
        c = st.from_fmp([self.file("i.json", [row])], "T", "US", "T", "2026-12-31", ["gross_profit"])
        self.assertIsNone(st.val(c, 2025, "gross_profit"))
        self.assertEqual(st.val(c, 2025, "revenue"), 10)


class Page(Base):
    ANALYSIS = {"headline": "หัวข้อ", "strengths": ["ก"], "concerns": ["ข"], "tradeoff": "ค", "check_next": ["ง"]}

    def test_ratios_and_missing_parts(self):
        c = st.load(self.file("a.json", company(**{"2024": GOOD, "2025": {k: v for k, v in GOOD.items() if k not in ("capex", "eps")}})))
        m = vp.metrics(c)
        self.assertEqual(m["2024"]["fcf"], 100e6)
        self.assertIsNone(m["2025"]["fcf"])
        self.assertIsNone(m["2024"]["roe"])           # no year before it
        self.assertAlmostEqual(m["2025"]["roe"], 100 / 1200)
        self.assertAlmostEqual(m["2024"]["roic"], 140 * 0.8 / 1400)

    def test_pe_drops_years_before_a_split(self):
        c = st.load(self.file("a.json", company(**{"2023": {**GOOD, "shares": 50, "eps": 2.0}, "2024": GOOD, "2025": GOOD})))
        bars = [{"date": dt.date(y, 12, 31), "close": 20.0} for y in (2023, 2024, 2025)]
        self.assertEqual(vp.pe_history(c, bars), ([("2023", None), ("2024", 20.0), ("ตอนนี้", 20.0)], 0))

    def test_past_pe_uses_the_same_lag_as_today(self):
        c = st.load(self.file("a.json", company(**{"2023": GOOD, "2024": GOOD, "2025": GOOD})))
        # the price doubles every year; one year after each fiscal year end it is 20, 40, 80
        bars = [{"date": dt.date(y, 12, 30), "close": v} for y, v in ((2023, 10.0), (2024, 20.0), (2025, 40.0), (2026, 80.0))]
        hist, lag = vp.pe_history(c, bars)
        self.assertEqual(hist, [("2024", 20.0), ("2025", 40.0), ("ตอนนี้", 80.0)])
        self.assertEqual(lag, 364)

    def test_negative_equity_is_named_and_not_called_missing(self):
        low = {**GOOD, "equity": -200, "total_liabilities": 2200}
        c = st.load(self.file("a.json", company(**{"2024": low, "2025": low})))
        bars = [{"date": dt.date(2025, 12, 30), "close": 20.0}, {"date": dt.date(2025, 12, 31), "close": 20.0}]
        m = vp.metrics(c)
        text = "\n".join(vp.facts(c, m, vp.valuation(c, m, bars)))
        self.assertEqual(text.count("เพราะส่วนของผู้ถือหุ้นติดลบ"), 2)  # ROE and P/B

    def test_newest_share_count_sets_the_market_value(self):
        raw = company(**{"2024": GOOD, "2025": GOOD})
        raw["shares_now"] = {"v": 80, "src": "a"}
        c = st.load(self.file("a.json", raw))
        c = st.load(self.file("b.json", c))  # a saved file is not scaled twice
        v = vp.valuation(c, vp.metrics(c), [{"date": dt.date(2025, 12, 31), "close": 20.0}])
        self.assertEqual(v["mcap"], 20 * 80e6)

    def test_build_with_and_without_prices(self):
        years = {str(y): {**GOOD, "revenue": 1000 + 90 * i, "net_income": 100 + 10 * i, "eps": 1 + .1 * i} for i, y in enumerate(range(2021, 2026))}
        years["2023"] = {k: v for k, v in years["2023"].items() if k != "revenue"}
        comp = self.file("c.json", company(**years))
        an = self.file("an.json", self.ANALYSIS)
        rows = [{"date": d.isoformat(), "close": 20 + i * 0.01} for i, d in enumerate(days(1400))]
        out = os.path.join(self.dir.name, "o1")
        self.assertEqual(vp.main(["build", "--company", comp, "--analysis", an, "--out", out, "--prices", self.file("p.json", rows),
                                  "--price-source", "ทดสอบ", "--price-asof", "2026-12-31"]), 0)
        html = st.read(os.path.join(out, "index.html"))
        self.assertIn(">ไม่มี</text>", html)          # the missing revenue year is marked in the chart
        self.assertIn("P/E ตอนนี้", html)
        self.assertNotIn("nan", html.lower().replace("finance", "").replace("financials", ""))
        out = os.path.join(self.dir.name, "o2")
        self.assertEqual(vp.main(["build", "--company", comp, "--analysis", an, "--out", out]), 0)
        self.assertIn("ยังไม่มีราคาหุ้น", st.read(os.path.join(out, "index.html")))

    def test_advice_and_markup_are_refused_or_escaped(self):
        for text in ("ตอนนี้ควรซื้อ", "น่าสะสมมาก", "Strong buy"):
            with self.assertRaises(ValueError):
                page.no_advice({"x": [text]})
        page.no_advice(["ปันผลจ่ายรวม 5 ปี", "บริษัทซื้อหุ้นคืน", "ต้องรองบปี 2026"])
        self.assertNotIn("<script>x", page.bars(["<script>x"], [("a", "a", [1])], "t"))


class SharedFiles(unittest.TestCase):
    def test_copies_match(self):
        if not os.path.isdir(SIBLING):
            self.skipTest("stock-reversal-chart is not beside this plugin")
        for f in ("scripts/prices.py", "scripts/page.py", "references/data-sources.md"):
            with open(os.path.join(SKILL, f), "rb") as a, open(os.path.join(SIBLING, f), "rb") as b:
                self.assertEqual(a.read(), b.read(), f"{f} differs between the two plugins")


if __name__ == "__main__":
    unittest.main()
