#!/usr/bin/env node
// clout make-og — derive the shareable stills + GIF from a rendered clout.mp4.
// Produces: poster.jpg (best settled frame), og.jpg (1200x630 social card),
// and clout.gif (README-quality, size-conscious). Part of the launch kit so a
// single frozen frame is postable everywhere (the "any frame is a poster" law).
//
// Usage:
//   node make-og.mjs <video.mp4> [--poster-at 3.2] [--out-dir DIR]
//                    [--gif-start 0] [--gif-duration 6] [--gif-width 640]
import path from 'node:path';
import { promises as fs } from 'node:fs';
import { extractPoster, extractStill, makeGif, probeDurationSec } from './lib/ffmpeg.mjs';

function parse(argv) {
  const a = { posterAt: null, gifWidth: 640, gifStart: 0, gifDuration: null };
  a.video = argv[0];
  for (let i = 1; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--poster-at') a.posterAt = Number(argv[++i]);
    else if (k === '--out-dir') a.outDir = path.resolve(argv[++i]);
    else if (k === '--gif-start') a.gifStart = Number(argv[++i]);
    else if (k === '--gif-duration') a.gifDuration = Number(argv[++i]);
    else if (k === '--gif-width') a.gifWidth = Number(argv[++i]);
  }
  return a;
}

async function main() {
  const a = parse(process.argv.slice(2));
  if (!a.video) { console.error('usage: make-og.mjs <video.mp4> [--poster-at S] [--out-dir DIR]'); process.exit(1); }
  const video = path.resolve(a.video);
  const outDir = a.outDir || path.dirname(video);
  await fs.mkdir(outDir, { recursive: true });
  const dur = await probeDurationSec(video);
  const posterAt = a.posterAt != null ? a.posterAt : Math.min(dur * 0.75, dur - 0.3);

  // Poster: full-res best settled frame (the <video poster> + card image).
  const poster = path.join(outDir, 'poster.jpg');
  await extractPoster({ input: video, timestamp: posterAt, output: poster });

  // OG card: 1200x630, cover-cropped from the poster moment. Works as the link
  // preview on X/LinkedIn/Discord/Slack.
  const og = path.join(outDir, 'og.jpg');
  await extractStill({
    input: video,
    timestamp: posterAt,
    output: og,
    filter: 'scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630,setsar=1',
  });

  // README GIF: short, palette-optimized, capped width. Step down width/fps if
  // it blows the 10MB README cap.
  const gif = path.join(outDir, 'clout.gif');
  const gifDur = a.gifDuration != null ? a.gifDuration : Math.min(6, dur);
  for (const [w, fps] of [[a.gifWidth, 15], [a.gifWidth, 12], [520, 12], [420, 10]]) {
    await makeGif({ input: video, output: gif, fps, width: w, start: a.gifStart, duration: gifDur });
    if ((await fs.stat(gif)).size < 10 * 1024 * 1024) break;
    console.error(`  clout make-og: gif over 10MB at ${w}px/${fps}fps, retrying smaller…`);
  }

  const ogSize = (await fs.stat(og)).size;
  const gifSize = (await fs.stat(gif)).size;
  console.error(
    `clout make-og: poster.jpg @ ${posterAt.toFixed(2)}s · og.jpg (1200x630, ${Math.round(ogSize / 1024)}KB` +
      `${ogSize > 1024 * 1024 ? ' — OVER 1MB, re-run at higher --q' : ''}) · clout.gif (${Math.round(gifSize / 1024)}KB)`,
  );
}
main().catch((e) => { console.error('clout make-og failed:', e.message); process.exit(1); });
