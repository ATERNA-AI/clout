#!/usr/bin/env node
// clout render — self-contained, deterministic HTML -> MP4 renderer.
//
// It drives a composition that exposes a seek contract on `window`:
//   window.CLOUT = { fps, durationInFrames, width, height, audio?: [{src,start,duration,volume}] }
//   window.cloutReady : true (or a promise) once fonts/assets are loaded
//   window.cloutSeek(frame) : paint the exact visual state for that frame (pure fn of frame)
//
// The renderer seeks frame-by-frame, screenshots each, and muxes with ffmpeg.
// No proprietary CLI, no cloud, no network. Just Chrome + ffmpeg.
//
// Usage:
//   node render.mjs <composition-dir> [--output out.mp4] [--quality draft|final|high]
//                   [--scale 1] [--fps N] [--captions subs.ass] [--keep-frames]
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serveDir } from './lib/server.mjs';
import { launchPage } from './lib/browser.mjs';
import { muxVideo, burnSubtitles } from './lib/ffmpeg.mjs';

function parseArgs(argv) {
  const args = { _: [], quality: 'final', scale: 1, keepFrames: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--output' || a === '-o') args.output = argv[++i];
    else if (a === '--quality' || a === '-q') args.quality = argv[++i];
    else if (a === '--scale') args.scale = Number(argv[++i]);
    else if (a === '--fps') args.fps = Number(argv[++i]);
    else if (a === '--width') args.width = Number(argv[++i]);
    else if (a === '--height') args.height = Number(argv[++i]);
    else if (a === '--ratio') args.ratio = argv[++i]; // 16:9 | 1:1 | 9:16
    else if (a === '--captions') args.captions = argv[++i];
    else if (a === '--dump-captions') args.dumpCaptions = argv[++i];
    else if (a === '--probe-only') args.probeOnly = true;
    else if (a === '--frames-dir') args.framesDir = argv[++i];
    else if (a === '--keep-frames') args.keepFrames = true;
    else if (a === '--backend') args.backend = argv[++i];
    else args._.push(a);
  }
  return args;
}

// Injected before any composition code: make wall-clock deterministic so any
// incidental time-based animation renders identically every run.
function determinismInit() {
  let clockMs = 0;
  Object.defineProperty(window, '__cloutClockMs', {
    get: () => clockMs,
    set: (v) => (clockMs = v),
    configurable: true,
  });
  const realNow = Date.now.bind(Date);
  Date.now = () => window.__cloutClockMs;
  if (window.performance) window.performance.now = () => window.__cloutClockMs;
  // Keep a real clock available for the renderer's own timeouts.
  window.__cloutRealNow = realNow;
  // rAF resolves on the next microtask at the frozen time; compositions should
  // paint from cloutSeek(frame), not rAF, but this stops runaway loops.
  window.requestAnimationFrame = (cb) => setTimeout(() => cb(window.__cloutClockMs), 0);
  window.cancelAnimationFrame = (id) => clearTimeout(id);
}

const RATIOS = {
  '16:9': { width: 1920, height: 1080 },
  '1:1': { width: 1080, height: 1080 },
  '9:16': { width: 1080, height: 1920 },
  '4:5': { width: 1080, height: 1350 },
};

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const compDir = path.resolve(args._[0] || '.');

  // Resolve an optional size override so ONE composition renders every ratio.
  let sizeOverride = null;
  if (args.ratio && RATIOS[args.ratio]) sizeOverride = RATIOS[args.ratio];
  if (args.width && args.height) sizeOverride = { width: args.width, height: args.height };
  const sizeInitFn = (s) => { window.__CLOUT_SIZE = s; };
  try {
    await fs.access(path.join(compDir, 'index.html'));
  } catch {
    console.error(`clout render: no index.html in ${compDir}`);
    process.exit(1);
  }
  const output = path.resolve(args.output || path.join(compDir, '..', 'clout.mp4'));

  // Only the self-contained backend is implemented today; remotion/hyperframes
  // are a planned adapter (see references/render-engine.md). Fail loudly rather
  // than silently rendering on `self` when another backend was requested.
  if (args.backend && args.backend !== 'self') {
    console.error(`clout render: backend '${args.backend}' is not implemented yet — only 'self' is available.`);
    process.exit(1);
  }

  const server = await serveDir(compDir);
  let browser;
  const framesDir = args.framesDir || (await fs.mkdtemp(path.join(os.tmpdir(), 'clout-frames-')));
  await fs.mkdir(framesDir, { recursive: true });

  try {
    // First open a tiny probe page just to read config at a default size.
    const probe = await launchPage({ width: 1280, height: 720, scale: 1 });
    await probe.page.addInitScript(determinismInit);
    if (sizeOverride) await probe.page.addInitScript(sizeInitFn, sizeOverride);
    await probe.page.goto(server.origin + '/index.html');
    // Wait for the composition to declare itself ready.
    await probe.page.waitForFunction(() => window.CLOUT && (window.cloutReady === true));
    const cfg = await probe.page.evaluate(() => ({
      fps: window.CLOUT.fps,
      durationInFrames: window.CLOUT.durationInFrames,
      width: window.CLOUT.width,
      height: window.CLOUT.height,
      audio: window.CLOUT.audio || [],
      captions: window.CLOUT.captions || [],
    }));
    await probe.close();

    // Optionally emit the caption cues (source for the SRT/VTT sidecars).
    if (args.dumpCaptions) {
      await fs.writeFile(path.resolve(args.dumpCaptions), JSON.stringify(cfg.captions, null, 2));
      console.error(`clout render: wrote ${cfg.captions.length} caption cues -> ${args.dumpCaptions}`);
    }
    if (args.probeOnly) return; // the finally block closes the server + cleans up

    const fps = args.fps || cfg.fps || 30;
    const width = cfg.width;
    const height = cfg.height;
    const total = cfg.durationInFrames;
    console.error(
      `clout render: ${width}x${height} @ ${fps}fps · ${total} frames (${(total / fps).toFixed(1)}s) · quality=${args.quality} · engine=probe`,
    );

    // Real render pass at exact composition size.
    browser = await launchPage({ width, height, scale: args.scale });
    await browser.page.addInitScript(determinismInit);
    if (sizeOverride) await browser.page.addInitScript(sizeInitFn, sizeOverride);
    await browser.page.goto(server.origin + '/index.html');
    await browser.page.waitForFunction(() => window.CLOUT && window.cloutReady === true);
    console.error(`clout render: engine=${browser.engine}`);

    const pad = String(total).length;
    let lastPct = -1;
    for (let f = 0; f < total; f++) {
      await browser.page.evaluate((frame) => {
        window.__cloutClockMs = (frame / window.CLOUT.fps) * 1000;
        window.cloutSeek(frame);
        return document.fonts ? document.fonts.ready : true;
      }, f);
      const buf = await browser.page.screenshot();
      const name = `frame-${String(f).padStart(pad, '0')}.png`;
      await fs.writeFile(path.join(framesDir, name), buf);
      const pct = Math.floor((f / total) * 100);
      if (pct !== lastPct && pct % 10 === 0) {
        process.stderr.write(`  frames ${pct}%\r`);
        lastPct = pct;
      }
    }
    process.stderr.write('  frames 100%\n');
    await browser.close();
    browser = null;

    // Resolve audio track sources relative to the composition dir, and DROP any
    // that don't exist — audio is garnish; a missing file must render silent,
    // never crash the run (the muted-first guarantee).
    const resolved = (cfg.audio || []).map((t) => ({ ...t, src: path.resolve(compDir, t.src) }));
    const audioTracks = [];
    for (const t of resolved) {
      try {
        await fs.access(t.src);
        audioTracks.push(t);
      } catch {
        console.error(`clout render: audio not found, skipping (render stays silent): ${t.src}`);
      }
    }

    const framesPattern = path.join(framesDir, `frame-%0${pad}d.png`);
    // Insert `.nocap` before whatever extension the output has (not just .mp4),
    // and never collide with the final output path (guards in-place overwrite).
    const rawOut = args.captions
      ? /(\.[^.]+)$/.test(output)
        ? output.replace(/(\.[^.]+)$/, '.nocap$1')
        : output + '.nocap.mp4'
      : output;
    await muxVideo({
      framesPattern,
      fps,
      durationSec: total / fps,
      audioTracks,
      output: rawOut,
      quality: args.quality,
    });

    if (args.captions) {
      await burnSubtitles({ input: rawOut, subtitles: path.resolve(args.captions), output });
      await fs.rm(rawOut, { force: true });
    }
    console.error(`clout render: wrote ${output}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    await server.close();
    if (!args.keepFrames && !args.framesDir) await fs.rm(framesDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('clout render failed:\n' + (err.stack || err.message));
  process.exit(1);
});
