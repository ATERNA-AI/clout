# Step 2 — HOOK LAB

The hook is the whole ballgame. The scroll-stop decision happens by ~2 seconds, and the pattern-interrupt should land by ~1 second. So `/clout` doesn't write one hook and hope — it generates several across proven archetypes, scores them cold, and keeps the winner.

## Generate `--hooks` variants (default 5), one per archetype

Write a distinct hook for each archetype below. A "hook" here is: the **first line/visual on screen (0–2.5s)** plus a one-line note on what's *shown* while it's said.

| # | Archetype | Shape | Example (for a fictional "renders launch videos" tool) |
|---|---|---|---|
| 1 | **Show-the-thing / surprise demo** | Open on the result already happening | *[a finished vertical clip playing]* "This made itself." |
| 2 | **Bold testable claim** (must carry a ledger number) | A specific claim a skeptic could check | "One command → 3 aspect ratios, zero cloud." |
| 3 | **Pain-point** | "You know that moment when…" | "You shipped it. Then you opened a blank tweet." |
| 4 | **Before / after transformation** (historically highest watch-through) | The ugly before, the clean after | *[a raw screen recording]* → *[the polished cut]* |
| 5 | **Curiosity gap / question** | Open a loop the viewer must close | "What if the launch video was part of the build?" |

If the user gave a `--tone` or creative direction, bias the wording toward it — but still cover multiple archetypes; the tone flavors the hook, it doesn't replace the search.

## Score each with NERV (see [clout-score.md](clout-score.md))

For every variant, role-play a distracted developer mid-scroll and score Novelty / Emotion / Relevance / Void, 1–5 each. Write the scores down. Be honest — a hook you're proud of that scores 11 is an 11.

```
HOOK LAB — [Project]
V1 show-the-thing   "This made itself."                 N4 E4 R3 V4 = 15
V2 bold claim       "One command → 3 ratios, zero cloud" N4 E3 R5 V3 = 15
V3 pain-point       "You shipped it. Then a blank tweet." N5 E5 R5 V4 = 19  ← winner
V4 before/after     [raw → polished]                     N4 E4 R4 V4 = 16
V5 curiosity        "What if the video built itself?"     N3 E3 R3 V4 = 13
```

## Select the winner

The selected hook must clear **every** SCROLL-STOP condition:

- [ ] NERV ≥ 16/20.
- [ ] Reads legibly with the sound off (it works as burned-in text).
- [ ] Carries ≥ 1 ledger token (a real number or concrete noun from Step 1).
- [ ] Zero buzzwords (`node scripts/lint.mjs` on the hook text).
- [ ] Its payoff/point is visible by ~2.5s.
- [ ] Its first frame is product-or-outcome — never a logo or title card.

If nothing clears 16, **generate a second wave** (remix the two highest, or attack a new angle). Do not lower the bar. A 14 hook makes a 14 video no matter how good the rest is.

## Optional: A/B mode

If the user wants to learn what works, keep the **top 2** hooks and note them in the plan — Step 6 can render a second short cut with the runner-up hook so real platform numbers can settle it. Default is single-winner.

## Gate — SCROLL-STOP

The selected hook passes all six checkboxes above. Record it verbatim in `clout-plan.md`; it becomes the first beat of the storyboard and, usually, the poster frame.
