# WORDSPLIT — Cut the compound or call NO SPLIT

[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bergtvrs/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bergtvrs/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game with a twist nobody else is playing: **cut the compound word
into two real words — or call NO SPLIT when it can't be cut.**

`BUTTERFLY → BUTTER | FLY` ✓ — but `CANDLE` has no valid split, so the
right answer is **NO SPLIT**. Traps look splittable in two places, but only
one cut makes two real words. Round 3 words split in **two** places.

## The game

- **150 words** — 90 two-part compounds, 30 three-part compounds, 30 no-split decoys
- **3 rounds × 10 words, 60 seconds per round, 3 lives per round**
- **Scoring:** word length × 10 + time bonus, times a streak multiplier up to **x5**
- **Feedback at a glance:** giant letters, a glowing cut line, green correct
  splits with a score pop, red wrong cuts with a shake, hearts, a timer bar,
  and a streak flame
- **Final standings** with your rank, best streak, accuracy, and longest word

## How to play

1. A big word appears. Cut it into real words — or call NO SPLIT.
2. **Click** between two letters, or use **← →** to move the glowing cut
   line and **ENTER** to cut. Round 3 words need two cuts.
3. If the word has no valid split, press **N** or hit the **NO SPLIT** button.
4. A wrong cut or a wrong NO SPLIT costs 1 life and resets your streak.

Controls: `← →` move the cut · `ENTER` cut / start · `N` NO SPLIT ·
`P` pause · `R` restart. Sound is WebAudio beeps only — no assets, no network.

## Play it

Open `game/index.html` in a browser, or serve the `game/` folder with any
static server. The game runs fully offline; the only code is vanilla JS
under `game/src/`, one job per file.
