# The clout-score

The clout-score is `/clout`'s opinion of whether a cut will actually earn attention. It is run at three rising-fidelity checkpoints and it is always labeled **PREDICTED**, never measured:

1. **Hook text** (Step 2 — Hook Lab) — score the words.
2. **Storyboard** (Step 3) — score the plan.
3. **Rendered pixels** (Step 5 — Judge) — score the real frames.

Score like a **distracted person mid-scroll**, not like an evaluator being polite. The bar is "would this stop *me*", not "is this fine."

---

## NERV — the hook sub-rubric (used in Step 2)

Four dimensions, 1–5 each, out of 20.

| | Dimension | The question |
|---|---|---|
| **N** | Novelty | Is the opening a pattern-interrupt, or a cliché the viewer has scrolled past a thousand times? |
| **E** | Emotion / tension | Does it create a feeling — recognition, tension, "wait, what" — that a developer actually feels? |
| **R** | Relevance ("for me") | Does the target viewer instantly see *themselves*? Vague-universal scores low; sharply-specific scores high. |
| **V** | Void / curiosity gap | Does it open a loop the viewer needs closed enough to keep watching? |

Scoring:
- **< 12/20** — reject the variant outright.
- **12–15/20** — usable filler, not a winner.
- **≥ 16/20** — a real hook. The selected hook must clear this.

If no variant clears 16, **generate more** — never ship the least-bad one. A weak hook wastes the whole video.

---

## The full clout-score (0–100, used in Step 5 on real pixels)

Six weighted sub-scores. Score each from the extracted frames + the storyboard, then sum.

| Sub-score | Wt | How to check (from real frames, not intentions) |
|---|---|---|
| **Hook strength** | 20 | NERV ≥ 16 AND frame 0 shows product/result (pixel scan), not a logo/title. |
| **First-3s retention** (predicted) | 20 | The payoff/outcome is visible by ~2.5s; nothing dead before ~1s; the strongest visual is inside the first 3s. |
| **Muted comprehension** | 20 | Read only the on-screen text + captions across the extracted frames. Does the story hold with the sound off? |
| **Pacing / retention curve** | 15 | No static shot > 4s; a re-hook beat lands at 5–8s; no dead patch in the 5–15s zone; body beats ~2–3s. |
| **Caption legibility + safe zone** | 15 | Cap-height ≥ ~5% of frame; ≤ 2 lines; ≤ ~42 chars/line; contrast backing present; inside the per-ratio safe zone (9:16 lower-middle, 16:9/1:1 ~10% above bottom). |
| **Specificity / de-hype** | 10 | Every caption/copy string has ≥ 1 ledger token and zero buzzwords (`node scripts/lint.mjs`). |

**Ship threshold: ≥ 80/100, with no sub-score zeroed.**

### Auto hard-fails (any one → the cut fails regardless of total)

- Frame 0 is a **logo, title card, or intro montage**.
- A **dead / blank frame before ~1s**.
- The **payoff arrives after 2.5s**.
- **Muted comprehension fails** — the story only works with sound.
- A caption is **illegible or in a platform dead-zone**.

### On a fail — route the defect, don't restart

| Failing sub-score / hard-fail | Route back to |
|---|---|
| Hook strength, logo opening | Step 2 (Hook Lab) — new hook |
| First-3s retention, back-loaded payoff | Step 3 (Storyboard) — move the money shot earlier |
| Pacing, dead patch, static > 4s | Step 3 (Storyboard) — tighten / add re-hook |
| Caption legibility / safe zone | Step 4 (Compose) — reposition / restyle |
| Specificity / de-hype | Step 1–2 — rewrite copy with ledger tokens |
| Encode / determinism | Step 4 (Render) |

State the named defect, fix at the source, re-render. Cap at 3 loops per gate; then surface honestly to the user with the current score and what's blocking.

---

## Why linters run alongside the model

The rule-based checks — the buzzword block-list, the reading-time math, the safe-zone geometry, the first-frame pixel scan — run **independently** of your judgment so the planner can't quietly teach to the test. If your score and the linter disagree, the linter wins on the things it can measure. Your judgment owns the things it can't: taste, whether the joke lands, whether the hook actually stops a scroll.
