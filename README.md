# /clout

**You built it. Now go get the clout.**

`/clout` is a Claude Code skill that turns the project you just shipped into a complete, launch-ready promo kit — a scroll-stopping video, cut to every aspect ratio, captioned so it lands with the sound off, plus a poster, an OG card, a README GIF, and ready-to-paste copy for every platform you'd post it to.

It renders **entirely on your machine**. No cloud, no proprietary CLI, no account. Just Node, ffmpeg, and a headless Chrome.

```
/clout
```

## What you get

One command produces a `clout-out/` folder:

```
videos/   master_9x16 · master_1x1 · master_16x9 · teaser · discord_720p
images/   poster.jpg · og.jpg (1200×630) · clout.gif
captions/ captions.srt · captions.vtt
copy/     x · linkedin · hackernews · producthunt · reddit · discord
          clout-plan.md · share-copy.txt · playbook.md · clout-score.md
```

Every video is captioned for muted autoplay. Every copy string is specific and de-hyped (enforced, not promised). Every file traces back to one master cut that had to pass a scroll-stop score before it shipped.

## How it's different from a screen recording (and from `/brag`)

| | `/clout` |
|---|---|
| **Renderer** | Self-contained: headless Chrome + ffmpeg. No proprietary dependency. |
| **Output** | A full kit — 3+ ratios, teaser, GIF, OG, captions, 6-platform copy. |
| **Muted-first** | Captions burned in; "reads with sound off" is a hard gate. |
| **Hook** | A Hook Lab generates + scores variants; the winner has to earn ≥16/20. |
| **Quality gate** | An adversarial clout-score judges the real pixels and re-cuts if it's weak. |
| **Specificity** | A linter fails buzzwords and hype titles. "Streamline your workflow" can't ship. |
| **Licensing** | CC0 assets fetched on demand when a source is configured; provenance recorded per run. Renders silent by default. |

## Install

**Claude Code:**
```bash
/plugin marketplace add ATERNA-AI/clout
/plugin install clout@clout
```

**Any other agent** (Cursor, Codex, Copilot, Gemini CLI, opencode) via the [`skills`](https://github.com/vercel-labs/skills) CLI:
```bash
npx skills add https://github.com/ATERNA-AI/clout --skill clout
```

<details>
<summary>No installer? Copy the skill directly.</summary>

```bash
rsync -a --exclude '.DS_Store' skills/clout/ ~/.claude/skills/clout/
```
Restart your agent after copying.
</details>

Then set up the renderer once. First find where the skill installed (the path differs between a plugin install and a manual copy):

```bash
SKILL=$(find ~/.claude -type d -name clout -path '*skills*' 2>/dev/null | head -1)
cd "$SKILL/scripts"
npm install                      # installs the browser driver
npx playwright install chromium  # or rely on a system Chrome / Puppeteer
node doctor.mjs                  # verifies node, ffmpeg, and a browser
```

## Use it

From any project directory:

```text
/clout
```

Or steer it:

```text
/clout --tone "fake Series A launch from 2016"
/clout --ratios 9:16,1:1 --no-audio
/clout this. make the deploy the hero.
```

## How it works

`/clout` runs a six-gate pipeline, each gate a computable check, not a vibe:

1. **Ground** — read the code, build a proof ledger of what it actually does.
2. **Hook Lab** — generate + score hook variants; keep the one that stops the scroll.
3. **Storyboard** — a sound-off-first cut (15–25s), reading-time and pacing enforced.
4. **Compose + render** — a deterministic composition, rendered locally.
5. **Judge** — score the real rendered pixels; re-cut anything under 80/100.
6. **Ship the kit** — every ratio, still, caption, and per-platform post, plus a playbook.

The self-contained renderer drives a plain HTML/CSS/JS composition frame-by-frame through headless Chrome and muxes with ffmpeg — the same technique Remotion uses internally, with none of the lock-in.

## Requirements

- An agent that supports Agent Skills (Claude Code, opencode, Codex CLI, Cursor, …)
- **Node.js 18+**
- **FFmpeg** on `PATH`
- A headless browser — **Playwright** (recommended), **Puppeteer**, or a system **Chrome** (`node scripts/doctor.mjs` checks)

## What's in this repo

- `skills/clout/` — the skill: `SKILL.md`, references, the composition engine, and the render scripts
- `skills/clout/scripts/` — the self-contained renderer (`render.mjs`), caption/OG/lint/doctor tools
- `examples/` — benchmark project briefs used to test the skill
- `docs/` — the launch site
- `.claude-plugin/` — plugin manifest + marketplace catalog

## Credits

- Sound effects — [Kenney](https://kenney.nl/) (CC0)
- Rendering — headless Chromium + [FFmpeg](https://ffmpeg.org/)
- Built as the world-class successor to [`/brag`](https://github.com/latent-spaces/brag)

## License

MIT. See [LICENSE](LICENSE). Fetched audio assets carry their own CC0 licenses, recorded per run.
