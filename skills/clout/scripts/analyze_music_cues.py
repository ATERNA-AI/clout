#!/usr/bin/env python3
"""Optional beat/cue analysis for a /clout music bed.

Emits the cue schema /clout's beat-sync uses:
  { duration, tempo, beats: [{time, intensity}], strongCues: [{time, intensity, kind}] }

Beat sync is OPTIONAL and honest — only claim it when cuts actually snap to
these beats (major reveals within ~0.15s, entrances within ~0.10s). When
librosa/uv aren't available, /clout falls back to a fixed-tempo grid or simply
skips beat sync. Audio is garnish; nothing here can block a render.

Run via uv (auto-provisions deps from pyproject.toml):
  uv run --project skills/clout/scripts \
    python skills/clout/scripts/analyze_music_cues.py <track>.mp3 \
    --out <output-dir>/composition/assets/music/cues.json
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import librosa
import numpy as np


def analyze(path: str) -> dict:
    y, sr = librosa.load(path, mono=True)
    duration = float(librosa.get_duration(y=y, sr=sr))

    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr, units="frames")
    beat_times = librosa.frames_to_time(beat_frames, sr=sr)

    # Onset strength gives a per-beat "intensity" so we can rank strong cues.
    onset_env = librosa.onset.onset_strength(y=y, sr=sr)
    onset_times = librosa.times_like(onset_env, sr=sr)

    def intensity_at(t: float) -> float:
        idx = int(np.searchsorted(onset_times, t))
        idx = max(0, min(idx, len(onset_env) - 1))
        return float(onset_env[idx])

    raw = [(float(t), intensity_at(float(t))) for t in beat_times]
    if raw:
        peak = max(i for _, i in raw) or 1.0
    else:
        peak = 1.0

    beats = [{"time": round(t, 3), "intensity": round(i / peak, 3)} for t, i in raw]

    # Strong cues: the highest-intensity beats (drops/accents). Keep the top ~15%,
    # min 3, max 12 — these are the ones worth locking a major reveal to.
    ranked = sorted(raw, key=lambda p: p[1], reverse=True)
    n_strong = max(3, min(12, round(len(ranked) * 0.15)))
    strong = sorted(ranked[:n_strong], key=lambda p: p[0])
    strong_cues = [
        {"time": round(t, 3), "intensity": round(i / peak, 3), "kind": "strong_beat"}
        for t, i in strong
    ]

    return {
        "duration": round(duration, 3),
        "tempo": round(float(np.atleast_1d(tempo)[0]), 2),
        "beats": beats,
        "strongCues": strong_cues,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Analyze a track's beats + strong cues for /clout.")
    ap.add_argument("audio", help="path to an audio file (mp3/wav/ogg)")
    ap.add_argument("--out", required=True, help="output JSON path")
    args = ap.parse_args()

    data = analyze(args.audio)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, indent=2))
    print(
        f"clout beats: {data['tempo']} BPM, {len(data['beats'])} beats, "
        f"{len(data['strongCues'])} strong cues -> {out}"
    )


if __name__ == "__main__":
    main()
