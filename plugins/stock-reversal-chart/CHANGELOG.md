# Changelog

## 0.1.1 — 2026-12-31

Fixes from a strict dry run on HCA and a re-check of KO.

- **What comes after each wave is now right.** After waves 1, 3 and A the page said the price goes on
  the same way; the next wave runs against it.
- **Both prices that prove a count wrong are shown**, such as the start of the whole move for a wave C.
  Target zones that a rule forbids, or that the price has passed, are gone.
- **A lower low is never skipped.** Falls and rises now need the same ratio to count as a swing. This
  can change a count: KO moved from wave 5 to a correction after wave 5.
- The page says when the two counts fit about equally well, and when the price has crossed back over
  the line of a confirmed pattern. One-day jumps are judged against the stock's own normal days.
- A day still being traded is no longer called a close.

## 0.1.0 — 2026-12-31

- **First release.** One skill, `stock-reversal-chart`, and `/reversal-chart [ticker]`.
- Elliott Wave counted by rule, with an alternative count and the price that proves each wrong.
- Fibonacci, SMA 20/50/200, MACD 12/26/9, RSI 14, divergence, double tops and bottoms, and head
  and shoulders, each marked confirmed, unconfirmed or failed.
- A past record for every signal on the same stock, beside the figure for any day.
