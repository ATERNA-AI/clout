# The render engine

`/clout` ships its own renderer. No proprietary CLI, no cloud, no account — a composition is plain HTML/CSS/JS driven frame-by-frame through a headless Chrome and muxed by ffmpeg. This is the single biggest thing that separates `/clout` from `/brag` (which delegates 100% of rendering to HeyGen's Hyperframes).

## The seek contract

A composition is deterministic: every pixel is a pure function of the current frame. It exposes three things on `window`, which `scripts/render.mjs` relies on:

```js
window.CLOUT = { fps, width, height, aspect, durationInFrames, audio, captions }
window.cloutReady = true            // once fonts + media are loaded
window.cloutSeek(frame)             // paint the exact state for `frame`
```

You never write these by hand. `assets/composition/clout.js` provides `clout.compose({...})`, which builds all three for you.

## `clout.compose(config)`

```js
window.clout.compose({
  fps: 30,
  width: 1920, height: 1080,      // the authored size; the renderer overrides per ratio
  background: 'var(--bg)',
  music: { src: 'assets/music/track.mp3', volume: 0.3, from: 0 },   // optional
  scenes: [ /* scene objects, in order */ ],
})
```

### Scene object

```js
{
  name: 'hook',
  duration: 2.6,          // seconds
  fadeIn: 0.0,            // seconds (default 0.2)
  fadeOut: 0.15,          // seconds (default 0.2)
  crossfade: 0.25,        // seconds this scene overlaps INTO the next (default 0 = hard cut)
  caption: 'You shipped it.',   // burned-in muted-autoplay caption for this beat
  class: 'my-scene',      // optional extra class on the <section>
  audio: [ { src: 'assets/sfx/impact/soft.ogg', at: 0.05, volume: 0.7, duration: 0.4 } ], // optional
  setup(root, api) { root.innerHTML = '...'; },        // build DOM once (lazy, on first frame in-window)
  render(root, local, frame, api) { /* set styles from `local`/`frame` */ },
}
```

- **`setup`** runs once, lazily, the first time the scene is on screen. Build the DOM here.
- **`render`** runs every frame the scene is active. Set inline styles from `local` (frames since the scene started) and `frame` (global). This is where all animation happens.

### The `api` passed to setup/render

| Member | What |
|---|---|
| `api.interpolate(frame, [f0,f1,…], [v0,v1,…], { easing, extrapolateLeft, extrapolateRight })` | Map a frame to a value. Clamps by default. |
| `api.Ease` | `linear, inQuad, outQuad, inOutQuad, outCubic, inOutCubic, outQuart, outExpo, inOutExpo, outBack, outElastic` |
| `api.stagger(count, startFrame, everyFrames)` | Returns the start frame for each of `count` items. |
| `api.typed(text, local, startFrame, charsPerFrame)` | Characters of `text` visible so far (typewriter). |
| `api.rng(seed)` | Deterministic PRNG. Derive any "random" jitter from the frame, never `Math.random()`. |
| `api.clamp(v, lo, hi)` | Clamp. |
| `api.aspect` | `'landscape' \| 'square' \| 'portrait'` — **branch your layout on this.** |
| `api.width, api.height, api.fps` | Current render dims + fps. |

### Everything else is handled for you

- **Captions** — any scene with a `caption` gets a burned-in, high-contrast caption bar, auto-positioned per aspect (lower-middle on 9:16, ~10% above bottom on 16:9/1:1). All cues are also exposed on `window.CLOUT.captions` for the SRT/VTT export.
- **Audio** — `music` + per-scene `audio` become `window.CLOUT.audio`; the renderer offsets, gains, mixes, limits, and normalizes to −14 LUFS.
- **Fades / crossfades** — driven by `fadeIn/fadeOut/crossfade`; the engine sets scene opacity per frame.
- **Duration** — computed from the scenes; you never set `durationInFrames`.

## Determinism — the rules you must follow

The renderer freezes the clock (`Date.now`, `performance.now`, `requestAnimationFrame` are shimmed to the current seek time), but you still must **not**:

- call `Date.now()` / `new Date()` / `Math.random()` in `render` — use `frame` and `api.rng(seed)`;
- `fetch()` anything at render time — inline all assets (fonts as `@font-face` with a bundled/embedded file or data URI; product screenshots as `<img src="assets/…">` or a `data:` URI);
- rely on CSS transitions/animations for anything that must be frame-accurate — drive it from `render` via `interpolate` instead (CSS transitions are for nothing, or purely decorative loops).

If frame N doesn't look identical every render, you broke determinism.

## Multi-ratio from one composition

Author **one** composition. The renderer re-runs it at each ratio by injecting the target size before `compose()`, so `api.aspect` / `api.width` / `api.height` are correct. Branch layout in `setup`:

```js
setup(root, api) {
  const stack = api.aspect === 'portrait';
  root.innerHTML = stack ? verticalLayout() : sideBySideLayout();
}
```

Then Step 6 renders each ratio: `render.mjs composition --ratio 9:16 -o videos/master_9x16.mp4`.

## `scripts/render.mjs` — the CLI

```
node scripts/render.mjs <composition-dir> \
  [--output out.mp4] [--quality draft|final|high] \
  [--ratio 16:9|1:1|9:16|4:5] [--width N --height N] \
  [--fps N] [--scale N] [--keep-frames]
```

- Serves the composition over localhost (so fonts/assets resolve like a browser), drives Chrome, screenshots each frame, and muxes with ffmpeg (`yuv420p`, `+faststart`, even dims).
- `draft` (crf 28, veryfast) for iteration; `final` (crf 17, slow) for delivery; `high` for the master.
- Prints the resolved size, frame count, and the browser engine it used.

`node scripts/doctor.mjs` verifies node ≥ 18, ffmpeg, ffprobe, and a headless browser.

## Backends (`--backend`)

The self-contained backend is the **only one implemented today**, and it's the point — `/clout` works with nothing but Node, ffmpeg, and a browser. Two more are **planned** behind the same adapter contract (seek a frame deterministically, render a ratio to MP4). `render.mjs --backend` accepts `self` and errors clearly on anything else until they land.

| Backend | Status | Note |
|---|---|---|
| `self` (default) | **implemented** | headless Chrome + ffmpeg, bundled here. Apache/BSD/LGPL. Runs anywhere with Node + ffmpeg + a Chrome. |
| `remotion` | planned | React/Remotion composition. **Source-available, not MIT** — free for individuals / ≤3-person for-profits, paid above that. Surface the license before choosing it. |
| `hyperframes` | planned | HeyGen's engine (what `/brag` uses). Proprietary; needs its own install. Parity option only. |

## Reproducibility note

macOS/Homebrew Chrome renders are deterministic *run to run on the same machine*, which is all a launch video needs. Byte-identical renders *across machines* require pinned Chromium + fonts + ffmpeg (a Docker image); scope any "byte-reproducible" claim to that. Also note: some minimal ffmpeg builds lack the `subtitles`/`drawtext` filters (libass/freetype) — which is exactly why `/clout` burns captions **in the composition**, not via an ffmpeg filter. Caption files (`.srt`/`.vtt`) are emitted separately for upload platforms.
