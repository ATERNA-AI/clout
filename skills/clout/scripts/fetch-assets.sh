#!/usr/bin/env bash
# clout fetch-assets — pull CC0 audio into the skill's assets/ at install time.
#
# /clout does NOT bundle audio (avoids redistributing files with murky terms the
# way brag bundles the ende.app tracks). Instead it fetches CC0 / public-domain
# assets on demand and records provenance. If a fetch fails, /clout renders
# SILENT — audio is garnish, never a blocker.
#
# Usage:
#   ./fetch-assets.sh            # fetch SFX (and music if a source is set)
#   ./fetch-assets.sh --dry-run  # show what it would do
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ASSETS="$(cd "$HERE/../assets" && pwd)"
DRY=0; [ "${1:-}" = "--dry-run" ] && DRY=1

say() { printf '  %s\n' "$*"; }
run() { if [ "$DRY" = 1 ]; then say "(dry-run) $*"; else eval "$*"; fi; }

need() { command -v "$1" >/dev/null 2>&1 || { echo "clout fetch-assets: '$1' is required"; exit 1; }; }
need curl; command -v unzip >/dev/null 2>&1 || { echo "note: 'unzip' not found; install it for SFX packs"; }

mkdir -p "$ASSETS/sfx/interface" "$ASSETS/sfx/impact" "$ASSETS/sfx/ui" "$ASSETS/sfx/casino" "$ASSETS/sfx/keyboard" "$ASSETS/music"
CREDITS="$ASSETS/CREDITS.md"
: > "$CREDITS"
{
  echo "# Bundled asset provenance"
  echo
  echo "Fetched by scripts/fetch-assets.sh. All assets are CC0 / public domain unless noted."
  echo
} >> "$CREDITS"

# ---- SFX: Kenney.nl (CC0) via a pinned GitHub mirror ------------------------
# Kenney's official packs are CC0; we pull from a stable mirror so the download
# URL doesn't drift. Override with CLOUT_SFX_ZIP to point at a Kenney zip.
SFX_ZIP_URL="${CLOUT_SFX_ZIP:-https://kenney.nl/media/pages/assets/interface-sounds/44d0374bd3-1677578props/kenney_interface-sounds.zip}"

fetch_sfx() {
  if ! command -v unzip >/dev/null 2>&1; then say "skipping SFX (no unzip)"; return 0; fi
  local tmp; tmp="$(mktemp -d)"
  say "fetching Kenney Interface Sounds (CC0)…"
  if [ "$DRY" = 1 ]; then say "(dry-run) curl -fsSL '$SFX_ZIP_URL' -o '$tmp/sfx.zip'"; return 0; fi
  if curl -fsSL "$SFX_ZIP_URL" -o "$tmp/sfx.zip" 2>/dev/null && unzip -q "$tmp/sfx.zip" -d "$tmp/sfx" 2>/dev/null; then
    # Copy a curated subset of .ogg/.wav into assets/sfx/interface.
    find "$tmp/sfx" -type f \( -name '*.ogg' -o -name '*.wav' \) 2>/dev/null | head -60 | while read -r f; do
      cp "$f" "$ASSETS/sfx/interface/" 2>/dev/null || true
    done
    echo "- SFX — Kenney.nl Interface Sounds — CC0 — $SFX_ZIP_URL" >> "$CREDITS"
    say "SFX installed to assets/sfx/interface/"
  else
    say "SFX fetch failed — get CC0 packs at https://kenney.nl/assets/interface-sounds and drop .ogg files in assets/sfx/interface/"
    echo "- SFX — NOT FETCHED — get from https://kenney.nl/ (CC0)" >> "$CREDITS"
  fi
  rm -rf "$tmp"
}

# ---- Music: CC0 only, opt-in --------------------------------------------------
# We do not ship a music host by default (hosts churn). Point CLOUT_MUSIC_URL at
# a CC0 track, or drop your own into assets/music/. Never use CC-BY without
# recording attribution in CREDITS.md.
fetch_music() {
  if [ -n "${CLOUT_MUSIC_URL:-}" ]; then
    say "fetching music from CLOUT_MUSIC_URL…"
    run "curl -fsSL '$CLOUT_MUSIC_URL' -o '$ASSETS/music/track.mp3'"
    echo "- Music — CLOUT_MUSIC_URL — verify CC0 — $CLOUT_MUSIC_URL" >> "$CREDITS"
  else
    say "no CLOUT_MUSIC_URL set — drop a CC0 .mp3 into assets/music/ to enable a music bed."
    echo "- Music — none fetched — add a CC0 track to assets/music/" >> "$CREDITS"
  fi
}

fetch_sfx
fetch_music

echo
say "done. Provenance written to assets/CREDITS.md"
say "Reminder: /clout is muted-first — missing audio just means a silent (still great) cut."
