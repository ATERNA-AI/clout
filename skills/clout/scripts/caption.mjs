#!/usr/bin/env node
// clout caption — turn a caption track into shareable sidecar files (.srt, .vtt)
// and a styled .ass for optional hard-burning. Feeds the muted-autoplay design:
// the composition already burns captions visually; these are for platforms that
// accept upload captions (YouTube, LinkedIn) or a re-burn at a different style.
//
// Usage:
//   node caption.mjs <captions.json> [--out-dir DIR] [--font "Inter"] [--size 54]
// captions.json: [{ "start": 0, "end": 2.6, "text": "You shipped it." }, ...]
import { promises as fs } from 'node:fs';
import path from 'node:path';

function pad(n, w = 2) { return String(n).padStart(w, '0'); }
// SRT/VTT: HH:MM:SS,mmm — integer-carry math so a value like 2.9996 becomes
// 00:00:03,000, never the malformed 00:00:02,1000.
function ts(sec, sep) {
  let tot = Math.round(sec * 1000);
  const ms = tot % 1000; tot = (tot - ms) / 1000;
  const s = tot % 60; tot = (tot - s) / 60;
  const m = tot % 60;
  const h = (tot - m) / 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}${sep}${pad(ms, 3)}`;
}
// ASS/SSA: H:MM:SS.cc — centiseconds (2 digits), also carry-safe.
function assTs(sec) {
  let tot = Math.round(sec * 100);
  const cs = tot % 100; tot = (tot - cs) / 100;
  const s = tot % 60; tot = (tot - s) / 60;
  const m = tot % 60;
  const h = (tot - m) / 60;
  return `${h}:${pad(m)}:${pad(s)}.${pad(cs, 2)}`;
}

function toSrt(cues) {
  return cues
    .map((c, i) => `${i + 1}\n${ts(c.start, ',')} --> ${ts(c.end, ',')}\n${c.text}\n`)
    .join('\n');
}
function toVtt(cues) {
  return 'WEBVTT\n\n' + cues.map((c) => `${ts(c.start, '.')} --> ${ts(c.end, '.')}\n${c.text}`).join('\n\n') + '\n';
}
function toAss(cues, { font = 'Inter', size = 54 } = {}) {
  const header =
    `[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 2\n\n` +
    `[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n` +
    // BorderStyle 3 = opaque box; bottom-center (Alignment 2); high-contrast white on black.
    `Style: Clout,${font},${size},&H00FFFFFF,&H00000000,&H96000000,-1,3,4,0,2,80,80,90,1\n\n` +
    `[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
  const events = cues
    .map((c) => `Dialogue: 0,${assTs(c.start)},${assTs(c.end)},Clout,,0,0,0,,${c.text.replace(/\n/g, '\\N')}`)
    .join('\n');
  return header + events + '\n';
}

async function main() {
  const argv = process.argv.slice(2);
  const src = argv[0];
  if (!src) { console.error('usage: caption.mjs <captions.json> [--out-dir DIR] [--font NAME] [--size N]'); process.exit(1); }
  let outDir = path.dirname(path.resolve(src));
  let font = 'Inter', size = 54;
  for (let i = 1; i < argv.length; i++) {
    if (argv[i] === '--out-dir') outDir = path.resolve(argv[++i]);
    else if (argv[i] === '--font') font = argv[++i];
    else if (argv[i] === '--size') size = Number(argv[++i]);
  }
  let cues = JSON.parse(await fs.readFile(path.resolve(src), 'utf8'));
  // Sort and clamp so crossfade-overlapping cues don't produce invalid sidecars.
  cues = cues.slice().sort((a, b) => a.start - b.start);
  for (let i = 0; i < cues.length - 1; i++) if (cues[i].end > cues[i + 1].start) cues[i].end = cues[i + 1].start;
  await fs.mkdir(outDir, { recursive: true });
  const base = path.join(outDir, 'captions');
  await fs.writeFile(base + '.srt', toSrt(cues));
  await fs.writeFile(base + '.vtt', toVtt(cues));
  await fs.writeFile(base + '.ass', toAss(cues, { font, size }));
  console.error(`clout caption: wrote ${base}.srt / .vtt / .ass (${cues.length} cues)`);
}
main().catch((e) => { console.error('clout caption failed:', e.message); process.exit(1); });
