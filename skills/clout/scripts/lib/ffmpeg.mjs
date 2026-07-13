// ffmpeg helpers: mux PNG frames + a mixed audio bed into an mp4, pull a poster
// frame, build a README-quality GIF, and burn captions. ffmpeg is the only
// external binary /clout render needs (node ships everything else).
import { spawn } from 'node:child_process';
import path from 'node:path';

const FFMPEG = process.env.CLOUT_FFMPEG || 'ffmpeg';
const FFPROBE = process.env.CLOUT_FFPROBE || 'ffprobe';

export function run(bin, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'], cwd: opts.cwd });
    let stderr = '';
    let stdout = '';
    child.stderr.on('data', (d) => (stderr += d));
    child.stdout.on('data', (d) => (stdout += d));
    child.on('error', (e) => reject(new Error(`${bin} failed to start: ${e.message}`)));
    child.on('close', (code) => {
      // ffprobe prints results to stdout; ffmpeg logs to stderr and produces no
      // stdout. Resolve with stdout when present, else stderr.
      if (code === 0) resolve(stdout || stderr);
      else reject(new Error(`${bin} exited ${code}\n${stderr.split('\n').slice(-25).join('\n')}`));
    });
  });
}

const QUALITY = {
  draft: { crf: 28, preset: 'veryfast' },
  final: { crf: 17, preset: 'slow' },
  high: { crf: 15, preset: 'slower' },
};

/**
 * Build the audio filtergraph that offsets, trims, gains and mixes N tracks.
 * tracks: [{ src, music?, seek?, start=0, duration, volume=1 }]
 *   - input index is (array index + 1): input 0 is the PNG frame sequence.
 *   - music: true  -> `seek` is a source in-point, gets gentle edge fades, and
 *     the input is -stream_loop'd (see muxVideo) so a short bed still fills.
 *   - sfx (music falsy): `start` places it on the timeline via adelay.
 * Returns { filter, outLabel } or null when there are no tracks.
 */
function buildAudioGraph(tracks) {
  if (!tracks || tracks.length === 0) return null;
  const parts = [];
  const labels = [];
  tracks.forEach((t, i) => {
    const input = i + 1; // input 0 is the frame sequence
    const vol = t.volume ?? 1;
    const label = `a${i}`;
    let chain = `[${input}:a]aresample=48000`;
    if (t.music) {
      const seek = Math.max(0, t.seek ?? 0);
      const dur = t.duration;
      if (dur) chain += `,atrim=${seek.toFixed(3)}:${(seek + dur).toFixed(3)},asetpts=PTS-STARTPTS`;
      else if (seek > 0) chain += `,atrim=${seek.toFixed(3)},asetpts=PTS-STARTPTS`;
      chain += `,volume=${vol.toFixed(3)},afade=t=in:st=0:d=0.4`;
      if (dur) chain += `,afade=t=out:st=${Math.max(0, dur - 0.6).toFixed(3)}:d=0.6`;
    } else {
      chain += `,volume=${vol.toFixed(3)}`;
      if (t.duration) chain += `,atrim=0:${t.duration.toFixed(3)},asetpts=PTS-STARTPTS`;
      const delayMs = Math.max(0, Math.round((t.start ?? 0) * 1000));
      if (delayMs > 0) chain += `,adelay=${delayMs}:all=1`;
    }
    parts.push(`${chain}[${label}]`);
    labels.push(`[${label}]`);
  });
  // Sum the tracks, tame peaks, then normalize to ~-14 LUFS — the loudness
  // target X/YouTube/LinkedIn normalize to, so clout audio isn't quietly
  // turned down (or blasted) relative to everything else in the feed.
  const norm = 'loudnorm=I=-14:TP=-1.5:LRA=11';
  const mix =
    labels.length === 1
      ? `${labels[0]}alimiter=limit=0.97,${norm}[aout]`
      : `${labels.join('')}amix=inputs=${labels.length}:duration=longest:normalize=0[amixed];[amixed]alimiter=limit=0.97,${norm}[aout]`;
  return { filter: `${parts.join(';')};${mix}`, outLabel: '[aout]' };
}

/**
 * Mux frames (+ optional audio) into an mp4.
 * opts: { framesPattern, fps, durationSec, audioTracks, output, quality }
 */
export async function muxVideo(opts) {
  const q = QUALITY[opts.quality] || QUALITY.final;
  const args = ['-y', '-framerate', String(opts.fps), '-i', opts.framesPattern];

  const graph = buildAudioGraph(opts.audioTracks);
  if (graph)
    for (const t of opts.audioTracks) {
      if (t.music) args.push('-stream_loop', '-1'); // short beds repeat to fill the video
      args.push('-i', t.src);
    }

  if (graph) {
    args.push('-filter_complex', graph.filter, '-map', '0:v', '-map', graph.outLabel);
    args.push('-c:a', 'aac', '-b:a', '256k');
  } else {
    args.push('-map', '0:v', '-an');
  }

  args.push(
    '-c:v', 'libx264',
    '-preset', q.preset,
    '-crf', String(q.crf),
    '-pix_fmt', 'yuv420p',
    '-r', String(opts.fps),
    '-movflags', '+faststart',
  );
  if (opts.durationSec) args.push('-t', opts.durationSec.toFixed(3));
  args.push(opts.output);
  await run(FFMPEG, args);
  return opts.output;
}

/** Extract a single high-quality JPG poster at `timestamp` seconds. */
export async function extractPoster({ input, timestamp, output, width }) {
  const args = ['-y', '-ss', String(timestamp), '-i', input, '-frames:v', '1', '-q:v', '2'];
  if (width) args.push('-vf', `scale=${width}:-2:flags=lanczos`);
  args.push(output);
  await run(FFMPEG, args);
  return output;
}

/** Build a high-quality, size-conscious GIF (two-pass palette) for READMEs. */
export async function makeGif({ input, output, fps = 15, width = 640, start, duration }) {
  const trim = [];
  if (start != null) trim.push('-ss', String(start));
  if (duration != null) trim.push('-t', String(duration));
  const vf =
    `fps=${fps},scale=${width}:-1:flags=lanczos,` +
    `split[s0][s1];[s0]palettegen=max_colors=200:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;
  await run(FFMPEG, ['-y', ...trim, '-i', input, '-vf', vf, '-loop', '0', output]);
  return output;
}

/**
 * Burn a subtitle file (.ass preferred for styling, .srt ok) into the video.
 * Captions must survive muted autoplay, so /clout burns them in rather than
 * shipping a sidecar track.
 */
export async function burnSubtitles({ input, subtitles, output }) {
  // ffmpeg's subtitles filter mangles absolute paths (':' is an option
  // separator, Windows drive letters, etc.). Sidestep it entirely: run ffmpeg
  // from the subtitle's directory and reference it by basename. Input/output
  // are plain argv, so their absolute paths are unaffected.
  const dir = path.dirname(path.resolve(subtitles));
  // From inside `dir`, the basename needs no quoting (no ':' / path separators).
  // Keep caption filenames space-free (we always name them captions.{ass,srt}).
  const base = path.basename(subtitles);
  await run(
    FFMPEG,
    [
      '-y', '-i', path.resolve(input),
      '-vf', `subtitles=${base}`,
      '-c:a', 'copy',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      path.resolve(output),
    ],
    { cwd: dir },
  );
  return output;
}

/** Extract a social OG still (16:9 or 1.91:1) with optional scale. */
export async function extractStill({ input, timestamp, output, filter }) {
  const args = ['-y', '-ss', String(timestamp), '-i', input, '-frames:v', '1', '-q:v', '2'];
  if (filter) args.push('-vf', filter);
  args.push(output);
  await run(FFMPEG, args);
  return output;
}

export async function probeDurationSec(input) {
  const out = await run(FFPROBE, [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', input,
  ]);
  return parseFloat(out.trim());
}

export { FFMPEG, FFPROBE };
