# Audio

Audio is garnish. The cut ships muted-first and passes with sound off. Everything in this doc is polish for the ~10-20% who unmute, layered on top of a video that already works silent. If you ever find yourself fixing a weak cut with sound, stop and fix the cut.

## The one law

**The muted version is the product. Audio is a bonus track, never a crutch.** 80-92% of feed views are muted. Captions are burned in, first frame is product, timing reads without a single decibel. If the story only lands with sound on, the story is broken. Go back to the edit.

What audio actually buys you:
- A music bed that gives the ~10-20% unmuted viewers momentum and a sense of production value.
- SFX that reward attention at exact motion moments (a card lands, a reveal hits, text types).
- Nothing else. No narration crutches, no sound-driven jokes, no "wait for the beat drop."

**Intentional non-goals** (things `/brag` reaches for that `/clout` deliberately skips): voiceover / TTS narration, and per-frame audio-reactive visuals. Both push the video toward "watch with sound," and the renderer freezes the clock for deterministic frames, so paint-time audio analysis isn't a fit. `/clout` bets everything on the muted cut instead.

## Wiring audio in clout.js

Audio is declared in `compose()`. Two channels: **one music bed** on the top-level `music` key, and **per-scene SFX** on each scene's own `audio` array. There is no top-level `audio` key — SFX belong to the scene they punctuate.

```js
compose({
  music: { src: 'assets/music/track.mp3', volume: 0.3, from: 0 },
  scenes: [
    {
      name: 'reveal', duration: 3.0,
      audio: [
        { src: 'assets/sfx/interface/click_002.ogg', at: 0.20, volume: 0.7 },
        { src: 'assets/sfx/impact/impact_soft_01.ogg', at: 1.05, volume: 0.75, duration: 0.6 },
      ],
      setup(root, api) { /* ... */ }, render(root, local, frame, api) { /* ... */ },
    },
  ],
})
```

### `music: { src, volume, from }`

| field | rule |
|---|---|
| `src` | Path **relative to the composition directory**, e.g. `assets/music/track.mp3`. Never a bare filename, never absolute. |
| `volume` | **0.3 default. Hard ceiling 0.5.** Above 0.5 it fights the SFX and reads as an ad. |
| `from` | Source in-point: seconds *into the track* to start playback. Skip a slow intro and land on an active bar at t=0. Default `0`. |

The bed truncates to the video length automatically, and a short bed is looped to fill it. The renderer applies a gentle fade-in/out at the edges, so you don't fade it yourself.

### per-scene `audio: [{ src, at, volume, duration }]`

| field | rule |
|---|---|
| `src` | Path **relative to the composition directory**, e.g. `assets/sfx/interface/click.ogg`. Never a bare filename, never absolute. |
| `at` | Seconds from **this scene's start** (not the absolute timeline). Align to motion START (see Timing). |
| `volume` | 0.55-0.85. See Volume policy. |
| `duration` | Optional. Trims/caps the clip. Only needed for long impacts or tails; short one-shots ignore it. |

### What the renderer does for you

You set relative volumes; the renderer handles the mastering:
- Mixes music + all SFX into one track.
- Normalizes the final mix to **-14 LUFS**.
- Limits peaks so no stacked SFX clips.

So `volume` values are *relative balance*, not final loudness. Set the mix, let the renderer master it. Do not pre-normalize your own assets or hand-tune for absolute dB.

## Asset sourcing

Assets are **not bundled**. `scripts/fetch-assets.sh` runs at install and populates:

```
<skill>/assets/music/    # CC0 music beds (copy the one you use into composition/assets/music/)
<skill>/assets/sfx/      # Kenney families: interface/ impact/ ui/ casino/ keyboard/
```

By default `fetch-assets.sh` populates `sfx/interface/` (a Kenney CC0 pack) and only fetches music when `CLOUT_MUSIC_URL` is set. The other SFX families and the music dir stay empty until you drop in your own CC0 files — so most first runs render silent, by design. Copy the specific files a composition uses into `composition/assets/...` before rendering (`render.mjs` resolves audio paths relative to the composition dir).

Rules:
- **If an asset is missing, render silent. Never fail the render over audio.** A missing SFX or bed is a no-op, not an error. The muted-first cut still ships.
- **CC0 only.** Music from a self-mirrored CC0 subset (SoundSafari / CC0 music), SHA-256 pinned. SFX from Kenney via a pinned mirror (e.g. `Calinou/kenney-ui-audio`).
- **Reject CC-BY and Pixabay-license** unless attribution is auto-burned into `CREDITS.md`. Default to CC0 and skip the hassle.
- Every shipped audio asset's provenance (source, license, SHA-256) goes in `CREDITS.md`.

## Tone → SFX energy

Same laws for every tone. What changes is density and loudness, not whether audio is allowed to carry the cut (it never is).

| tone | SFX energy | families to reach for | notes |
|---|---|---|---|
| default | sparse, dry | `interface/`, `ui/` | 2-4 accents total. Restraint. Silence is fine. |
| polished | minimal, soft | `interface/`, `impact/` (soft) | Quieter SFX (0.55-0.65). Music bed does the work. |
| deadpan | almost none | `ui/` | 1-2 accents max, low volume. The joke is the restraint. |
| cinematic | one big soft impact | `impact/` | A single reveal hit. Do not stack. Let the bed swell. |
| app-store | clean, upbeat | `interface/`, `ui/`, one `casino/` chime on success | Confident, not loud. Success bell allowed. |
| yc-parody | denser, punchy | `interface/`, `casino/`, `impact/` | More stagger accents; still muted-first. |
| chaotic | dense, playful | `casino/`, `interface/`, `impact/` | Most accents allowed — but still accent the strong beats, not every frame. |
| freeform `--tone` | inherit `default` energy | pick by moment table | Start sparse, add only what a moment earns. |

## Moment → sound heuristic

Trigger sound off what's happening on screen, using Kenney family names.

| moment | sound | family / example |
|---|---|---|
| sequential cards / list items entering | card or drop tick per accented item | `casino/card_*.ogg`, `interface/drop_*.ogg` |
| big reveal (hero shot, final result) | one soft impact | `impact/impact_soft_*.ogg` |
| typed text appearing | keypress per burst (not per char) | `keyboard/key_*.ogg` |
| simulated cursor click / button press | one UI click | `interface/click_*.ogg`, `ui/click_*.ogg` |
| success / confirmation / "it worked" | bell or chime, once | `casino/chip_*.ogg`, `interface/confirmation_*.ogg` |
| section / scene transition | soft whoosh or nothing | `ui/switch_*.ogg` (sparingly) |

Rules of thumb:
- One reveal = one impact. Stacking impacts reads cheap.
- Typed text: fire a keypress on the *start* of each word/chunk, not every character. 3-5 per line, not 40.
- Success chime is the only place a bright sound is welcome. Don't chime twice.

## Timing

Timing is where SFX earns its keep or dies.

- **Align SFX to the START of motion, not the middle or end.** The click fires as the element begins moving. A late SFX reads as a mistake.
- **Entry pop lands 0-0.1s BEFORE the first visible frame** of the element. Sound-slightly-early feels tight; sound-late feels broken. Set `at` ~0.05s under the visual start.
- **Accent first, last, and strongest of a stagger — not every item.** A 6-card stagger gets 2-3 accents (first lands, maybe the standout, final settles), never 6 ticks in a row. Machine-gun SFX is the fastest way to sound like a cheap ad.
- Match `at` to the actual scene start times in your composition. If you retime a scene, retime its SFX.

## Beat sync (optional, honest)

Beat-syncing cuts to music is optional and easy to fake badly. Two paths:

1. **Detected beats** — `scripts/analyze_music_cues.py` (uv-run, librosa) analyzes the chosen bed and returns beat/downbeat timestamps. Snap scene cuts and major entrances to those.
2. **Fixed-tempo grid fallback** — if analysis is unavailable or the bed has no clear beat, lay a fixed BPM grid and align to it. Honest, predictable, no false "synced to the music" claim.

**Only claim beat-sync if cuts actually snap to detected beats.** Tolerances:

| element | snap tolerance |
|---|---|
| major cut / scene change | ±0.15s of a detected beat |
| element entrance / SFX accent | ±0.10s of a detected beat |

If cuts don't land inside those windows, it isn't beat-synced — don't say it is, in copy or in the playbook. Overclaiming beat-sync is a credibility leak with exactly the technical audience this kit targets.

## Volume policy

Relative values (renderer masters to -14 LUFS afterward):

| channel | volume | notes |
|---|---|---|
| music bed | **0.3** default, **0.5 hard ceiling** | Above 0.5 it fights SFX and reads as ad-energy. |
| SFX (general) | 0.55-0.85 | Punchy accents live near the top; ambient ticks near the bottom. |
| SFX — deadpan / polished | 0.55-0.65 | Softer on purpose. Restraint is the register. |
| success chime | ~0.75 | Bright enough to feel earned, not a jump-scare. |
| soft impact (reveal) | 0.70-0.80 | One per cut, with a short tail via `duration`. |

Defaults that just work: `music.volume = 0.3`, SFX at `0.7`, drop deadpan/polished SFX to `0.6`. If it sounds loud in your head, it's loud — pull it down. The muted viewer never knows, and the unmuted viewer thanks you.