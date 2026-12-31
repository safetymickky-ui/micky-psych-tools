# stock-reversal-chart

Name one stock and get one phone page in Thai that looks for reversals on the daily chart:

- **Elliott Wave**: a main count, an alternative, and the price that proves each one wrong.
- **Fibonacci, SMA, MACD, RSI**, on charts that share the same dates.
- **Reversal signs now**: divergence, double tops and bottoms, head and shoulders, crosses, each
  marked confirmed, unconfirmed or failed.
- **The past record**: how often each signal was right on this stock after 60 trading days,
  beside the same figure for any day.

Use it by asking ("นับคลื่น Elliott ของ KO", "หาจุดกลับตัว BDMS") or with `/reversal-chart KO`.

An Elliott count is a judgement. The plugin makes it repeatable by applying the hard rules to
every possible labelling, but the best fit is not the most likely future. Rules and settings:
`skills/stock-reversal-chart/references/how-it-counts.md`.

## What it needs

Daily open, high, low, close and volume:

- **US**: the FMP connector, free plan, from 2015.
- **Thailand, Hong Kong**: EODHD through the Firecrawl connector, 10 credits a stock.
- **Any market**: a CSV you downloaded.

**Tried on 31 Dec 2026:** KO, HCA, NKE, BABA and NVDA with real FMP prices. SMA, RSI, MACD and ATR
match TA-Lib to at least 12 decimals over 2,500 days of KO. The EODHD route is built from its documentation
and tested on made-up answers in the same shape; it had no credits left that day.

## Next to its neighbours

- Statements and valuation: `vi-stock-trends`. Screens and full reviews: `vi-stock-screen-research`.
- `prices.py`, `page.py` and `references/data-sources.md` are identical copies of the ones in
  `vi-stock-trends`. Change both; the tests fail when they differ.
- Tests: `python3 -m unittest discover -s plugins/stock-reversal-chart/tests`

The scripts use only Python's standard library and never touch the network.

## Install

In the Claude app: Settings > Plugins, find it under micky-psych-tools and press Install. In Claude
Code:

```
/plugin marketplace update micky-psych-tools
/plugin install stock-reversal-chart@micky-psych-tools
```
