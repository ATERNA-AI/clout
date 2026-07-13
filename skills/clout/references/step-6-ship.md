# Step 6 — SHIP THE KIT

One approved master → a full arsenal. Every deliverable is a deterministic derivative of the composition you already judged. This is the payoff: `/clout` ships ~15 files where `/brag` ships 4.

## The kit manifest

```
clout-out/<project>-<date>/
  videos/
    master_9x16.mp4        1080×1920   the source of truth (primary ratio)
    master_1x1.mp4         1080×1080   X + LinkedIn feed default
    master_16x9.mp4        1920×1080   YouTube / HN / landscape
    teaser_9x16.mp4        6s loopable, opens on the money shot
    discord_720p.mp4       720p, < 10MB, inline free-tier playback
  images/
    poster.jpg             the best settled frame (for <video poster>)
    og.jpg                 1200×630 social/link card (< 1MB)
    clout.gif              README GIF, ~640px, 15fps, < 10MB (auto-steps down if over)
  captions/
    captions.srt           upload sidecar (LinkedIn / YouTube)
    captions.vtt           web sidecar
  copy/
    x.md  linkedin.md  hackernews.md  producthunt.md  reddit.md  discord.md
  clout-plan.md            the plan + storyboard (from Step 3)
  captions.json            the caption cues (source for the sidecars)
  share-copy.txt           the canonical one-caption post
  playbook.md              what to upload where, with caveats
  clout-score.md           the score card from Step 5
  CREDITS.md               asset provenance (only if audio was used)
```

## 1. Render every requested ratio from the one composition

```bash
C=<output-dir>/composition; V=<output-dir>/videos; mkdir -p "$V"
node <skill>/scripts/render.mjs "$C" --ratio 9:16 --quality high -o "$V/master_9x16.mp4"
node <skill>/scripts/render.mjs "$C" --ratio 1:1  --quality high -o "$V/master_1x1.mp4"
node <skill>/scripts/render.mjs "$C" --ratio 16:9 --quality high -o "$V/master_16x9.mp4"
```

(Only render the ratios in `--ratios`. The master primary ratio you already rendered in Step 4 can be reused.)

## 2. Teaser + Discord cut

```bash
# 6s loopable teaser, starting at the money-shot timestamp <T>:
ffmpeg -y -ss <T> -t 6 -i "$V/master_9x16.mp4" -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -movflags +faststart -an "$V/teaser_9x16.mp4"

# Discord: 720p, must land under 10MB for inline free-tier playback:
ffmpeg -y -i "$V/master_1x1.mp4" -vf scale=-2:720 -c:v libx264 -crf 26 -pix_fmt yuv420p \
  -c:a aac -b:a 128k -movflags +faststart "$V/discord_720p.mp4"
# verify: ls -l "$V/discord_720p.mp4"  (re-encode at higher crf if ≥10MB)
```

## 3. Stills + GIF

```bash
node <skill>/scripts/make-og.mjs "$V/master_1x1.mp4" \
  --poster-at <poster-T> --out-dir <output-dir>/images \
  --gif-start <money-T> --gif-duration 6
# → images/poster.jpg, images/og.jpg (1200×630), images/clout.gif
```

Use the 1:1 or 16:9 master for the OG card (link previews are landscape/square). Use the poster timestamp you chose in Step 5.

## 4. Caption sidecars

Dump the cues from the composition, then generate the sidecars:

```bash
node <skill>/scripts/render.mjs "$C" --ratio 9:16 --dump-captions <output-dir>/captions.json --probe-only
node <skill>/scripts/caption.mjs <output-dir>/captions.json --out-dir <output-dir>/captions
# → captions/captions.srt, .vtt   (.ass also written, unused unless re-burning)
```

(Or write `captions.json` by hand from the plan's caption lines + scene timings — it's `[{start,end,text}]`.)

## 5. Per-platform copy — the arsenal's words

Write one file per platform in `copy/`, following the templates and registers in [platforms.md](platforms.md). Each is re-voiced for its platform; they are **not** the same paragraph pasted six times:

- `x.md` — ≤280 standalone post (+ optional thread). Bold specific claim.
- `linkedin.md` — ≤140-char hook before "See more" + a real body. Attach `captions.srt`.
- `hackernews.md` — `Show HN: <Product> – <plain use case>`. No superlatives, no "!", one number, one honest limitation (from the ledger).
- `producthunt.md` — tagline ≤50, description ≤260, first maker comment.
- `reddit.md` — build-log voice, link last, honest.
- `discord.md` — casual one-liner.

Then `share-copy.txt` — the single canonical caption (tone-matched, postable as-is).

**Lint every copy file — this is a gate, not a suggestion:**

```bash
node <skill>/scripts/lint.mjs <output-dir>/copy --require-token --ledger "<tokens>" --hn <output-dir>/copy/hackernews.md
```

Fix every hit before shipping. Buzzwords and hype-titles fail here.

## 6. Playbook + score card

- `playbook.md` — a short runbook: for each platform, which video file, which copy file, and the one caveat (e.g. "Discord: drag the 720p file in, not a link"; "GitHub: paste the GIF, `<video>` gets stripped"; "native upload beats a link — ~42% more reach"). See [platforms.md](platforms.md).
- `clout-score.md` — paste the Step 5 score card (PREDICTED label intact).
- `CREDITS.md` — if any CC0 audio was used, list source + license per asset.

## Gate — KIT COMPLETE

- [ ] Every requested ratio rendered; teaser + Discord cut present.
- [ ] Poster, OG (< 1MB), GIF (< 10MB) generated.
- [ ] Caption sidecars written.
- [ ] All six copy files written and **`lint.mjs` passes** (incl. `--hn`).
- [ ] `share-copy.txt`, `playbook.md`, score card present. `discord_720p.mp4` < 10MB.

## Tell the user

Report: where the kit is, the clout score, one sentence on what the video does creatively, and the two or three highest-leverage places to post it first. Offer to re-roll a scene, change tone, or render another ratio.
