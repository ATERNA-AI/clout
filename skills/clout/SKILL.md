---
name: clout
description: Turn the project you just shipped into a complete, launch-ready promo kit — a scroll-stopping video (in every aspect ratio, captioned for muted autoplay), poster, OG image, README GIF, and per-platform copy — rendered locally with zero proprietary dependencies. Use when someone says "/clout", "let's get clout for this", "make a launch video", "turn this into a promo", "help me post about what I built", or wants to show off a project. Reads the project code directly — no live URL or screenshots required.
---

# /clout

You built it. Now go get the clout.

`/clout` turns the project in the current directory into a **launch kit**: one scroll-stopping master video, cut to every aspect ratio, captioned so it lands with the sound off, plus a poster, an OG card, a README GIF, and ready-to-paste copy for every platform you'd post it to. It renders locally on a self-contained headless-Chrome + ffmpeg pipeline — no cloud, no proprietary CLI, no account.

It is narrow, opinionated, measured, and a little bit unfair to `/brag`.

## What this skill does

1. **Grounds** in the real project — builds a "proof ledger" of what the thing actually does.
2. **Runs a Hook Lab** — generates and scores hook variants, keeps the one that stops the scroll.
3. **Storyboards** a sound-off-first cut (15–25s), enforcing reading-time and pacing laws.
4. **Composes** a deterministic video against the bundled engine, then **renders** it locally.
5. **Judges** the real rendered pixels against a clout-score rubric — and re-cuts if it's weak.
6. **Ships the kit** — every ratio, caption file, still, GIF, and per-platform caption, plus a posting playbook.

## Parsing the invocation

The user may invoke with natural language or flags:

```
/clout
/clout --tone chaotic
/clout --tone polished --ratios 9:16,1:1
/clout this. make it feel like a ridiculous Series A launch.
/clout --no-audio --hooks 6
```

| Option | Values | Default |
|---|---|---|
| `--tone` | preset or freeform description | inferred |
| `--ratios` | comma list of `16:9`, `1:1`, `9:16`, `4:5` | `16:9,1:1,9:16` |
| `--primary-ratio` | which ratio is the "master" others derive from | `9:16` |
| `--duration` | seconds | auto (15–25s) |
| `--hooks` | how many hook variants to generate in the Hook Lab | `5` |
| `--audio` / `--no-audio` | flag | audio on, but **the cut must work muted** |
| `--backend` | `self` (only implemented backend today; `remotion`/`hyperframes` are a planned adapter) | `self` |
| `--title` | string | inferred from project |

Tone can be a preset (`default`, `polished`, `yc-parody`, `chaotic`, `deadpan`, `cinematic`, `app-store`) or a freeform direction ("fake Series A launch from 2016", "museum exhibit", "overproduced mobile-game ad"). Map freeform to the nearest preset for pacing, but preserve the user's words in the plan and composition. See [references/tones.md](references/tones.md).

---

## Output directory

By default, output goes to `clout-out/`. Use a timestamped directory when a `clout-out/` already exists or the user asks for a fresh run without overwriting:

```
clout-out-2026-07-13-143022/
```

Generate the timestamp once at the start (`YYYY-MM-DD-HHmmss`) and use it for every path in the run. The full kit manifest is in [references/step-6-ship.md](references/step-6-ship.md).

---

## The pipeline — six gates

Each step ends in a **hard, computable gate**. Do not pass a gate on vibes; the gate is a checklist of numbers, linter output, or pixels. A failed gate loops back to the *named* stage with a specific defect (cap the loop at 3; then surface to the user).

### Step 0 — SETUP (once per machine)

Before Step 4 tries to render, make sure the renderer can run. First resolve the real skill directory — it differs by install method:

- Plugin install (`/plugin install clout@clout`): the skill lives in the agent's plugin cache. Find it: `find ~/.claude -type d -name clout -path '*skills*' 2>/dev/null | head -1` (or the equivalent for your agent).
- Manual copy / repo: `~/.claude/skills/clout` or `skills/clout` in the repo.

Then, in that skill's `scripts/` directory:

```bash
cd <skill>/scripts
[ -d node_modules ] || npm install          # installs the browser driver
npx playwright install chromium 2>/dev/null || true   # or rely on system Chrome / Puppeteer
node doctor.mjs                              # must print "clout is ready to render"
```

**Gate — READY:** `node doctor.mjs` exits clean (node ≥ 18, ffmpeg, ffprobe, and a headless browser all present). If it doesn't, fix what it names before continuing — a render with no browser fails at Step 4.

### Step 1 — GROUND
**Read:** [references/step-1-ground.md](references/step-1-ground.md)

Read the project code (and the live deploy if there is one). Build the **proof ledger**: what the product does *on screen*, ≥5 concrete tokens (real numbers or concrete nouns), the one capturable "money shot", the strongest visual, and one honest limitation. Extract the exact palette + fonts.

**Gate — PROOF LOCK:** the ledger has ≥5 concrete tokens, exactly one nominated money-shot moment, one honest limitation, and the extracted palette/fonts. `node scripts/lint.mjs` finds no buzzwords in your working notes.

### Step 2 — HOOK LAB
**Read:** [references/step-2-hook-lab.md](references/step-2-hook-lab.md) and [references/clout-score.md](references/clout-score.md)

Generate `--hooks` hook variants across the fixed archetypes. Score each with the NERV rubric while role-playing a distracted mid-scroll viewer. Keep the winner.

**Gate — SCROLL-STOP:** the selected hook scores ≥16/20 NERV, reads legibly muted, carries ≥1 ledger token, has zero buzzwords, its payoff is visible ≤2.5s, and its first frame is product-or-outcome (never a logo/title card). No qualifying hook → regenerate; never downgrade the bar.

### Step 3 — STORYBOARD
**Read:** [references/step-3-storyboard.md](references/step-3-storyboard.md), [references/captions.md](references/captions.md)

Write `<output-dir>/clout-plan.md`: the angle, the winning hook, a sound-off-first storyboard (Hook 0–2.5s → specific claim 2.5–5s → proof/demo → 1-line CTA), scene durations summing to 15–25s, a caption line per scene, and the audio direction.

**Gate — RETENTION + MUTED:** durations sum to 15–25s; no static beat > 4s; a re-hook beat lands at 5–8s; every caption passes the reading-time floor; and the **muted dry-run** (read only the on-screen text + captions, top to bottom) still tells the whole story.

### Step 4 — COMPOSE + RENDER
**Read:** [references/step-4-compose.md](references/step-4-compose.md), [references/render-engine.md](references/render-engine.md), [references/audio.md](references/audio.md)

Copy the engine into `<output-dir>/composition/`, author `index.html` against `clout.js` (real copy, real palette, the real product UI, ratio-aware layout), then render the master with `scripts/render.mjs`.

**Gate — DETERMINISM + FRAME-0:** the composition uses no `Date.now`/unseeded `Math.random`/render-time `fetch`; a probe renders and `render.mjs` reports a valid MP4 at the target size; frame 0 shows product-or-outcome; captions are legible in an extracted frame.

### Step 5 — JUDGE
**Read:** [references/step-5-judge.md](references/step-5-judge.md), [references/clout-score.md](references/clout-score.md)

Extract real frames (0.0s / ~1.0s / ~2.5s / mid / outro) from the rendered master, look at them, and score the cut 0–100 against the clout-score rubric. Run `scripts/lint.mjs` over the captions.

**Gate — CLOUT ≥ 80:** score ≥ 80/100 with no zeroed sub-score and no auto-hard-fail tripped (logo opening, dead frame < 1s, payoff > 2.5s, failed muted comprehension). Fail → route to the failing stage (weak hook → Step 2, dead patch → Step 3, encode/caption → Step 4) with the named defect, then re-render.

### Step 6 — SHIP THE KIT
**Read:** [references/step-6-ship.md](references/step-6-ship.md), [references/platforms.md](references/platforms.md)

Render every requested ratio from the one approved composition, then derive the poster, OG card, README GIF, teaser, caption sidecars, and **per-platform copy**. Write the posting playbook and the score card.

**Gate — KIT COMPLETE:** every manifest file exists and is spec-compliant (Discord < 10MB, README GIF < 10MB, OG < 1MB, HN title de-hyped via `lint.mjs --hn`), and `share-copy.txt` + `playbook.md` are written.

---

## Creative laws

These hold for every clout video regardless of tone. They are the difference between a launch video and a screen recording.

**The first frame is the product.** Frame 0 shows the thing running or the result — never a logo, title card, or intro montage. A wordmark, if any, rides small in a corner.

**Muted first.** 80–92% of feed views are muted. Every beat must read with the sound off; captions are burned into the composition, not bolted on. Audio is garnish. If the muted cut doesn't land, the video doesn't land.

**The hook is everything.** The scroll-stop decision happens by ~2 seconds. Plan the hook before anything else, and land the payoff by 2.5s.

**Specific, never generic.** "Streamline your workflow" is banned — and enforced by `lint.mjs`. Every caption and copy string carries ≥1 real number or concrete noun from the ledger.

**Show the thing.** At least one beat displays the real UI, real copy, or a faithful recreation of the product doing its job. No abstract filler, color washes, or stock motion graphics.

**Readable through motion, not despite it.** Keep pace high with fast cuts and motion — never by yanking text off before it can be read. Fast-in, then hold (short label ~0.8s settled; a sentence ~0.3s/word).

**Keep moving.** No static shot over 4 seconds. Put a re-hook beat at 5–8s where viewers drop.

**Funny earns its place.** Humor comes from the project's real absurdity, not from trying to be funny.

**Pattern (adapt, don't obey):**
```
Hook (0–2.5s) → Specific claim (2.5–5s) → Proof / demo (middle) → CTA / outro (last 2–4s)
```

## Tone presets

Seven presets ship (full definitions in [references/tones.md](references/tones.md)). Presets change surface — energy, pacing, type, transitions — never the laws above. The default register is **restraint** (Linear/Raycast craft), because engineers trust craft and distrust ad-energy motion graphics.

| Tone | Energy | One-liner |
|---|---|---|
| `default` | Playful, clean, postable | Good-vibes default, restrained by design |
| `polished` | Serious, elegant | For projects that aren't jokes |
| `yc-parody` | Deadpan startup energy | Absurd product, played completely straight |
| `chaotic` | Fast, loud | Over-the-top hype reel |
| `deadpan` | Calm, dry | The joke is that nothing is a joke |
| `cinematic` | Dramatic, trailer-scale | Big motion, bigger claims |
| `app-store` | Smooth, feature-card clean | Corporate but not boring |

A freeform `--tone` string always refines or overrides the preset.

---

## Requirements

- An agent that supports Agent Skills (Claude Code, opencode, Codex CLI, Cursor, …)
- Node.js 18+ and FFmpeg on `PATH`
- A headless browser for rendering — Playwright (recommended), Puppeteer, or a system Chrome. Run `node scripts/doctor.mjs` to check.

`/clout` renders entirely on your machine. Nothing is uploaded.
