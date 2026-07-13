# Step 4 — COMPOSE + RENDER

Turn the storyboard into a real, deterministic composition, then render the master cut. Read [render-engine.md](render-engine.md) for the full engine API; this is the workflow.

## 1. Copy the engine into the output

```bash
mkdir -p <output-dir>/composition/assets
cp <skill>/assets/composition/clout.js <output-dir>/composition/
cp <skill>/assets/composition/design-tokens.css <output-dir>/composition/
cp <skill>/assets/composition/template.html <output-dir>/composition/index.html
```

`<skill>` is `~/.claude/skills/clout` when installed, or `skills/clout` from the repo.

## 2. Author `composition/index.html`

Start from `index.html` (the copied template) and rewrite it for this project.

**a. Palette + fonts.** Replace the `:root` overrides with the exact values from the Step 1 ledger:

```html
<style>
  :root {
    --bg: #0b0b0f; --fg: #f4f4f5; --accent: #7c5cff; --accent-2: #22d3ee;
    --font-display: "InterVariable", ui-sans-serif, system-ui, sans-serif;
  }
  /* If the project's font is freely embeddable, @font-face it from a bundled
     woff2 in assets/ (remember: no fetch at render time). Otherwise pick the
     closest system fallback and move on — do not block on fonts. */
</style>
```

**b. Scenes = the storyboard.** One scene object per storyboard beat, in order. Put the winning hook in scene 1, the money shot in the strongest middle scene. Each scene's `caption` is the muted line from the plan.

**c. Show the real product.** For the reveal/proof beats, either:
- embed a real screenshot: `<img src="assets/shot.png">` (copy the file into `assets/`), or
- recreate the key UI in HTML/CSS using the project's real copy and palette (a card, a form, a result view, a terminal).

Never substitute abstract graphics for the product.

**d. Ratio-aware layout.** Branch on `api.aspect` in `setup` so portrait stacks what landscape places side by side:

```js
setup(root, api) {
  const stack = api.aspect === 'portrait';
  root.innerHTML = stack
    ? '<div class="col">…device…claim…</div>'
    : '<div class="row">…device…claim…</div>';
}
```

**e. Animate in `render`, from `local`/`frame`.** Use `api.interpolate` + `api.Ease`. Fast-in, then hold to the reading-time floor. Derive any jitter from `api.rng(seed)`, never `Math.random()`.

**f. Audio (optional, garnish).** If `--audio` and assets exist, add `music: { src, volume: 0.3 }` and per-scene `audio: [...]` (see [audio.md](audio.md)). Copy the files into `composition/assets/` first. If assets are missing, leave audio out — never block the render.

## 3. Determinism lint (do this before rendering)

Grep your composition for the determinism violations:

```bash
grep -nE "Date\.now|new Date\(|Math\.random|fetch\(|XMLHttpRequest" <output-dir>/composition/index.html
```

Any hit (outside a comment) breaks reproducible rendering — replace it (`frame`/`api.rng`, inlined assets). CSS transitions on frame-critical properties are also out; drive those from `render`.

## 4. Preview (optional, fast)

Open `composition/index.html?preview` in a browser to watch it play in real time and hot-check timing. Tell the user the path if they want to look.

## 5. Render the master

Render the primary ratio at high quality:

```bash
node <skill>/scripts/render.mjs <output-dir>/composition \
  --ratio 9:16 --quality high --output <output-dir>/videos/master_9x16.mp4
```

Use `--quality draft` while iterating (crf 28, veryfast) and `high` for the final master. The other ratios come in Step 6 from the same composition.

## 6. Frame-0 + legibility check

Pull the opening frame and a caption frame and **look at them**:

```bash
ffmpeg -y -ss 0.3 -i <output-dir>/videos/master_9x16.mp4 -frames:v 1 /tmp/f0.png
ffmpeg -y -ss 1.2 -i <output-dir>/videos/master_9x16.mp4 -frames:v 1 /tmp/cap.png
```

- Frame 0 must show the product/outcome, not a logo or blank.
- The caption must be legible and inside the safe zone.

## Gate — DETERMINISM + FRAME-0

- [ ] Determinism grep is clean (no `Date.now`/`Math.random`/`fetch` in the comp).
- [ ] `render.mjs` produced a valid MP4 at the target size (it prints the resolved dims + frame count).
- [ ] Frame 0 shows product-or-outcome.
- [ ] A pulled caption frame is legible and in the safe zone.

Passing here means you have a real master cut. Now let the Judge tear it apart (Step 5).
