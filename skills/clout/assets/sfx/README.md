# SFX

`/clout` does not bundle sound effects. They are **fetched at install** from CC0 sources (Kenney.nl) via `scripts/fetch-assets.sh`, which lays them out as:

```
sfx/interface/   UI clicks, switches, drops, a bell   (button taps, selections)
sfx/impact/      soft/heavy thuds, bells, punches      (reveals, transitions)
sfx/ui/          clicks + switch variants              (simulated interaction)
sfx/casino/      card + chip sounds                    (swipe/deal/stack moments)
sfx/keyboard/    per-keypress WAVs                      (typewriter animations)
```

All Kenney assets are CC0 (public domain, no attribution required); provenance is still logged in `assets/CREDITS.md`.

SFX are garnish and motion-matched — align them to the **start** of an animation, accent the first/last/strongest item of a stagger rather than every item, and thin out when the edit is busy. Missing SFX never block a render.
