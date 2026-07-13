# Step 5 — JUDGE

You just rendered a cut you made, so you want to like it. Don't. This step scores the **real pixels** against [clout-score.md](clout-score.md) and sends the cut back if it's weak. This is the gate `/brag` doesn't have: `hyperframes lint` checks that a render is *correct*, never that it's *good*.

## 1. Extract the frames that decide everything

From the rendered master:

```bash
M=<output-dir>/videos/master_9x16.mp4
for t in 0.0 1.0 2.5 middle outro; do :; done   # sample the key beats:
ffmpeg -y -ss 0.0 -i "$M" -frames:v 1 /tmp/j0.png
ffmpeg -y -ss 1.0 -i "$M" -frames:v 1 /tmp/j1.png
ffmpeg -y -ss 2.5 -i "$M" -frames:v 1 /tmp/j2.png   # payoff must be visible by here
ffmpeg -y -ss <mid> -i "$M" -frames:v 1 /tmp/jm.png
ffmpeg -y -ss <end-0.4> -i "$M" -frames:v 1 /tmp/je.png
```

**Actually look at each frame.** Read the image. You are grading what a viewer sees, not what you intended.

## 2. Score the six sub-scores (0–100 total)

Fill in the rubric from [clout-score.md](clout-score.md):

```
CLOUT SCORE — [Project] — master_9x16
  Hook strength            /20   [NERV of the on-screen hook + frame-0 is product?]
  First-3s retention       /20   [payoff visible by 2.5s? strongest visual early?]
  Muted comprehension      /20   [read captions only across frames — story holds?]
  Pacing / retention curve /15   [static <4s? re-hook 5–8s? no 5–15s dead patch?]
  Caption legibility+zone   /15   [cap-height ≥5%? ≤2 lines? contrast? safe zone?]
  Specificity / de-hype     /10   [lint.mjs clean? ≥1 ledger token per line?]
  ─────────────────────────────
  TOTAL                     /100
```

Run the computable checks alongside your eyes:

```bash
node <skill>/scripts/lint.mjs <output-dir>/captions.json --require-token --ledger "<tokens>"
```

## 3. Check the auto hard-fails

Any one of these fails the cut regardless of the total:

- [ ] Frame 0 is a logo / title card / intro montage.
- [ ] A dead or blank frame before ~1s.
- [ ] The payoff arrives after 2.5s.
- [ ] Muted comprehension fails (the story needs sound).
- [ ] A caption is illegible or in a platform dead-zone.

## 4. Pass, or route the defect back

- **≥ 80/100, no zeroed sub-score, no hard-fail** → pass. Note the score; it goes in the score card.
- **Otherwise** → name the single biggest defect and route it (table in [clout-score.md](clout-score.md)):
  - weak hook / logo open → **Step 2**
  - back-loaded payoff / dead patch / static > 4s → **Step 3**
  - caption legibility / safe zone / encode → **Step 4**
  - buzzwords / no ledger token → **Step 1–2** copy rewrite

Fix at the source, re-render, re-judge. **Cap at 3 loops per gate.** If it still won't clear 80 after 3 tries, stop and tell the user the current score, the blocking sub-score, and your honest read — do not ship a cut you know is weak and call it done.

## 5. Pick the poster beat

While you're in the frames, note the **single most postable frame** — usually the hook line settled, the money shot, or the outro lockup. Record its timestamp; Step 6 extracts the poster there.

## Gate — CLOUT ≥ 80

The master scores ≥ 80/100, no zeroed sub-score, no auto-hard-fail, and the poster timestamp is chosen. Only then fan out the kit.
