---
name: stock-reversal-chart
description: "Reads one stock's daily chart for reversal signs and puts it on one phone page in Thai: Elliott Wave counted by rule with a main count, an alternative and the price that proves each wrong, plus Fibonacci levels, SMA, MACD, RSI, divergence, double tops and bottoms, head and shoulders, and how often each signal worked on that stock before. Covers Thai (SET), Hong Kong and US stocks. Use when the user asks for technical analysis of a stock: \"ดูกราฟเทคนิค\", \"นับคลื่น Elliott\", \"Elliott Wave\", \"หาจุดกลับตัว\", \"reversal pattern\", \"Fibonacci\", \"ดู MACD RSI\", \"SMA ตัดกันยัง\", \"technical analysis KO\". Not for financial statements, valuation or a value-investing read (vi-stock-trends), and not for stock screens or full company reviews (vi-stock-screen-research)."
---

# stock-reversal-chart

One stock in, one page out: where the price stands in the wave count, which reversal signs are
confirmed, and at what price each reading is wrong.

## Rules that hold in every run

- **Code reads the prices, not eyes.** Every level, wave and signal comes from
  `scripts/chart_page.py`. Never read a value off a picture, and never move a wave by hand. If
  the user sees a different count, check it against the hard rules in
  [references/how-it-counts.md](references/how-it-counts.md) and say which rule it meets or breaks.
- **Always two counts when two exist**, each with the price that proves it wrong. A count is a
  judgement, and its score is fit, not probability.
- **Confirmed and unconfirmed stay apart.** An open pattern is never described as done.
- **No advice to buy or sell, no target presented as a forecast, no trades.** The page script
  refuses text that gives such advice.
- **Never read StockAnalysis, Jitta or TradingView pages with a tool** for the prices.

## Procedure

`S` below is this skill's `scripts/` folder. The scripts need only Python 3.

1. **Settle the stock.** Take the ticker and market from the request. Ask only when the name
   fits two listings.
2. **Get daily open, high, low, close and volume** as
   [references/data-sources.md](references/data-sources.md) says: look for a saved file first,
   then make the one call for that market, ten years back. Pass the answer through
   `python3 S/prices.py save raw.json --market US -o prices.json`, which leaves out a day still
   being traded. Closing prices alone are not enough, and the script stops on them.
3. **Read the facts:** `python3 S/chart_page.py facts --prices prices.json --ticker KO --currency USD`.
   Settings the user may change: `--sma 20,50,200`, `--macd 12,26,9`, `--rsi 14`, and
   `--years 3` for the stretch the wave count uses. Report a changed setting on the page.
4. **Check any one-day jump** the script notes against the news of that day before leaning on
   signals near it. No note means no jump out of line with this stock's normal days.
5. **Write analysis.json** in Thai, in short plain sentences, with the usual English terms:
   - `headline`: what the chart shows now, in one sentence.
   - `reading`: 2 or 3 paragraphs. First, how the two counts differ and the prices that prove one
     of them wrong, as `facts` lists them; say so when the two fit equally well. Next, which reversal signs are confirmed and which way they point. Last,
     whether those signs did better than any day in the past record. When the interval covers
     the any-day figure, say that the signal has not beaten chance on this stock. Under 10 cases,
     say that there are too few to tell.
6. **Build:** `python3 S/chart_page.py build --prices prices.json --ticker KO --name "Coca-Cola" --currency USD --price-source "FMP" --price-asof "31 ธ.ค. 2026" --analysis analysis.json --out out`.
   It writes `out/index.html` and one editable SVG per chart.
7. **Deliver.** Publish `out/index.html` as a private artifact titled `กราฟเทคนิค <TICKER>`.
   When the user already has that page, publish to the same link. With no artifact tool, hand
   over the HTML file. In chat, answer in two or three sentences: the main count and its wrong
   price, the alternative, and the confirmed signs. No table in chat.

## When it cannot count

When no labelling passes the rules, the page says so and shows the rest. Do not loosen a rule
to get a count. Fewer than 120 days of prices is too short; fewer than about 310 leaves out the
past record.

## Not for

Statements and valuation (`vi-stock-trends`), screens and full reviews
(`vi-stock-screen-research`), intraday trading, position sizing, crypto, forex and options.
