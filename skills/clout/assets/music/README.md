# Music

`/clout` does not bundle music. Tracks are **fetched at install** (or dropped in by you), CC0 only, with provenance recorded in `assets/CREDITS.md`.

- Enable a bed: `CLOUT_MUSIC_URL=<cc0-track-url> ./scripts/fetch-assets.sh`, or drop a `.mp3` here yourself.
- Volume policy: music sits at ~0.3 (never above 0.5); the renderer normalizes the final mix to −14 LUFS and limits peaks.
- Optional beat sync: `scripts/analyze_music_cues.py` (via `uv`) writes `cues.json` beside the track.

Audio is garnish. `/clout` is muted-first — a silent cut is still a great cut. Never use a CC-BY track without recording attribution in `CREDITS.md`.
