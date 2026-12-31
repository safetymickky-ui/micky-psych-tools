# How the signals are worked out

Read this when the user asks why a wave, level or signal is where it is, or wants a setting
changed.

## Swing points

A high or low counts as a swing once the price has moved away from it by a set multiple of
the stock's normal daily range (median ATR 14 as a share of price). The ratio is the same up and
down, so a fall below the last low always counts as a new low. The newest swing is still
open: it moves if the price goes further. The wave count tries six multiples from 3 to 15, so
it sees small and large waves.

## Elliott Wave

Every labelling of the swings of the last three years is tried. One that breaks a hard rule is
thrown out:

- Wave 2 goes past the start of wave 1.
- Wave 3 fails to pass the end of wave 1.
- Wave 4 enters the price range of wave 1.
- Wave 3 is the shortest of waves 1, 3 and 5.
- Wave 5 fails to pass the end of wave 3.
- Wave B passes the end of wave 5, or the whole correction passes the start of wave 1.

The rest are ranked by how close they come to usual proportions (wave 2 near 50 to 62% of wave
1, wave 3 near 1.6 times wave 1, wave 4 near 24 to 50% of wave 3, C near A), by whether waves 2
and 4 differ, and by how much of the chart they cover. The rank is **fit, not probability**.
No study used here shows that a better fit forecasts better.

The alternative is the best remaining count that points the other way overall. If none does, it is
the best one that puts the price in another wave. When the two fit about equally well (within
0.05), the page says that neither leads: a small move can then swap them.

The price that proves a count wrong is the nearest price that breaks a rule or ends the
labelled wave: the end of wave 1 while in wave 4, the end of wave 4 while in wave 5, the end of
wave B while in wave C, and so on. Some counts are also wrong on the other side: a wave A or C may
not run past the start of the whole move, and a wave 5 may not grow so long that wave 3 ends up the
shortest. The page shows both prices.

Target zones are wave lengths measured in percent, not in money. A zone is shown only when the
price has not reached it yet, no rule forbids it, and it lies within about 65% of the wave's end.

Not counted: diagonals, truncated fifths, triangles, expanded flats and combined corrections.
On a chart that is really one of these, both counts can be wrong at once.

## Other signals

- **SMA** 20, 50, 200 days; **MACD** 12, 26, 9; **RSI** 14 with Wilder smoothing. The results
  match TA-Lib on ten years of prices.
- **Fibonacci** 23.6, 38.2, 50, 61.8 and 78.6% of the large swing the price is working on.
- **Divergence**: a lower low in price with a higher low in RSI (by 2 points or more) or MACD,
  and the reverse at highs.
- **Double top or bottom**: two swings within 1.5 normal daily ranges of each other, confirmed
  by a close beyond the swing between them. **Head and shoulders** needs the line through the
  two inner swings to break. A close beyond the pattern's extreme marks it failed. When it was
  confirmed and the price has since closed back across the line, the page says so.
- **MACD cross** counts as a reversal sign only from below zero going up, or above zero going
  down. **SMA cross** is the 50 against the 200.

## The past record

Each signal is dated on the day it could first be known. The table counts how often the price
stood on the signal's side 60 trading days later, and sets that beside the same figure for any
day. Signals of one kind within 20 trading days count once. The interval is a 95% Wilson
interval. When it covers the any-day figure, the signal has not been told apart from chance on
this stock.
