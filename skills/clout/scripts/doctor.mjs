#!/usr/bin/env node
// clout doctor — verify the environment can render self-contained (no cloud).
import { spawnSync } from 'node:child_process';
import { accessSync } from 'node:fs';

const ok = (m) => console.log(`  \x1b[32m✓\x1b[0m ${m}`);
const bad = (m) => console.log(`  \x1b[31m✗\x1b[0m ${m}`);
const warn = (m) => console.log(`  \x1b[33m!\x1b[0m ${m}`);

let fail = 0;

// Node 18+ (top-level await, fetch, node:test). 20+ recommended.
const major = Number(process.versions.node.split('.')[0]);
if (major >= 18) ok(`node ${process.versions.node}`);
else { bad(`node ${process.versions.node} — need 18+`); fail++; }

function has(bin, args = ['-version']) {
  const r = spawnSync(bin, args, { stdio: 'ignore' });
  return r.status === 0 || r.status === 1; // some tools exit 1 on -version
}

if (has(process.env.CLOUT_FFMPEG || 'ffmpeg')) ok('ffmpeg on PATH'); else { bad('ffmpeg not found — brew install ffmpeg'); fail++; }
if (has(process.env.CLOUT_FFPROBE || 'ffprobe')) ok('ffprobe on PATH'); else { bad('ffprobe not found (ships with ffmpeg)'); fail++; }

// A headless browser: playwright > puppeteer > system Chrome.
let browser = null;
try { await import('playwright'); browser = 'playwright'; } catch {}
if (!browser) { try { await import('puppeteer'); browser = 'puppeteer'; } catch {} }
if (!browser) {
  const paths = [
    process.env.CLOUT_CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const p of paths) { try { accessSync(p); browser = `system chrome (${p})`; break; } catch {} }
}
if (browser) ok(`headless browser: ${browser}`);
else { bad('no headless browser — run: npm i -D playwright && npx playwright install chromium'); fail++; }

// Optional: uv for the rich music-cue analyzer.
if (has('uv', ['--version'])) ok('uv present (rich beat analysis available)');
else warn('uv not found — beat sync falls back to the zero-dep grid (optional)');

console.log('');
if (fail === 0) console.log('\x1b[32mclout is ready to render.\x1b[0m');
else { console.log(`\x1b[31m${fail} blocker(s) above.\x1b[0m Fix them, then re-run: node doctor.mjs`); process.exit(1); }
