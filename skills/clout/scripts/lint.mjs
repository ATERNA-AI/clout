#!/usr/bin/env node
// clout lint — the specificity / de-hype gate. Runs over every caption and copy
// string the skill produces and FAILS (nonzero exit) on:
//   • buzzword block-list hits (generic SaaS language developers distrust)
//   • strings with no "ledger token" (a number or a concrete project noun)
//   • --hn mode: superlatives / hype / "!" in a Show HN title
// This is what brag only promises in prose; /clout enforces it.
//
// Usage:
//   node lint.mjs <captions.json|copy-dir|file...> [--ledger "3 ratios,ffmpeg,..."]
//                 [--require-token] [--hn copy/hackernews.md] [--json]
import { promises as fs } from 'node:fs';
import path from 'node:path';

const BUZZWORDS = [
  'streamline', 'seamless', 'seamlessly', 'powerful', 'revolutionize', 'revolutionary',
  'unlock', 'cutting-edge', 'cutting edge', 'effortless', 'effortlessly', 'elevate',
  'supercharge', 'leverage', 'robust', 'game-changing', 'game changer', 'next-gen',
  'next generation', 'best-in-class', 'best in class', 'synergy', 'empower', 'delight',
  'frictionless', 'turnkey', 'holistic', 'paradigm', 'disrupt', 'disruptive',
  'world-class', 'state-of-the-art', 'bleeding-edge', 'reimagine', 'transform your',
  'take it to the next level', 'unleash', 'harness the power',
];
// HN's `Show HN` register rewards plainness and punishes hype.
const HN_HYPE = ['amazing', 'awesome', 'incredible', 'insane', 'mind-blowing', 'revolutionary', 'ultimate', 'best', 'fastest', 'easiest', '!!'];

const hasNumber = (s) => /\b\d/.test(s);

function lintUnit(text, { ledger, requireToken }) {
  const issues = [];
  const lower = text.toLowerCase();
  for (const w of BUZZWORDS) if (lower.includes(w)) issues.push({ kind: 'buzzword', detail: w });
  if (requireToken) {
    const ledgerHit = ledger.some((t) => t && lower.includes(t.toLowerCase()));
    if (!hasNumber(text) && !ledgerHit)
      issues.push({ kind: 'no-ledger-token', detail: 'no number or concrete project noun' });
  }
  return issues;
}

async function collectUnits(target) {
  const units = [];
  const stat = await fs.stat(target).catch(() => null);
  if (!stat) return units;
  if (stat.isDirectory()) {
    for (const f of await fs.readdir(target)) units.push(...(await collectUnits(path.join(target, f))));
    return units;
  }
  const ext = path.extname(target);
  const raw = await fs.readFile(target, 'utf8');
  if (ext === '.json') {
    try {
      const data = JSON.parse(raw);
      const arr = Array.isArray(data) ? data : data.captions || [];
      arr.forEach((c, i) => units.push({ src: `${path.basename(target)}[${i}]`, text: typeof c === 'string' ? c : c.text || '' }));
    } catch { /* ignore non-caption json */ }
  } else if (ext === '.md' || ext === '.txt') {
    raw.split('\n').forEach((line, i) => {
      const t = line.trim();
      if (t && !t.startsWith('#') && !t.startsWith('```') && !t.startsWith('|')) units.push({ src: `${path.basename(target)}:${i + 1}`, text: t });
    });
  }
  return units;
}

async function main() {
  const argv = process.argv.slice(2);
  const targets = [];
  let ledger = [], requireToken = false, hnFile = null, asJson = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      if (argv[i + 1] == null) { console.error(`clout lint: ${a} needs a value`); process.exit(2); }
      return argv[++i];
    };
    if (a === '--ledger') ledger = val().split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--require-token') requireToken = true;
    else if (a === '--hn') hnFile = path.resolve(val());
    else if (a === '--json') asJson = true;
    else targets.push(path.resolve(a));
  }
  if (!targets.length && !hnFile) { console.error('usage: lint.mjs <captions.json|copy-dir|file...> [--ledger "..."] [--require-token] [--hn file]'); process.exit(2); }

  const findings = [];
  for (const t of targets) {
    for (const u of await collectUnits(t)) {
      for (const issue of lintUnit(u.text, { ledger, requireToken }))
        findings.push({ ...issue, src: u.src, text: u.text.slice(0, 80) });
    }
  }
  if (hnFile) {
    const raw = await fs.readFile(hnFile, 'utf8').catch(() => '');
    const titleLine = raw.split('\n').find((l) => /show hn/i.test(l)) || raw.split('\n').find((l) => l.trim());
    if (titleLine) {
      const low = titleLine.toLowerCase();
      for (const w of HN_HYPE) if (low.includes(w)) findings.push({ kind: 'hn-hype', detail: w, src: 'hackernews.md', text: titleLine.trim().slice(0, 80) });
      if (/!/.test(titleLine)) findings.push({ kind: 'hn-hype', detail: 'exclamation mark', src: 'hackernews.md', text: titleLine.trim().slice(0, 80) });
    }
  }

  if (asJson) { console.log(JSON.stringify({ pass: findings.length === 0, findings }, null, 2)); }
  else if (findings.length === 0) console.log('\x1b[32m✓ clout lint: clean — specific, de-hyped, ledger-bound.\x1b[0m');
  else {
    console.log(`\x1b[31m✗ clout lint: ${findings.length} issue(s)\x1b[0m`);
    for (const f of findings) console.log(`  [${f.kind}] ${f.detail}  ·  ${f.src}: "${f.text}"`);
  }
  process.exit(findings.length === 0 ? 0 : 1);
}
main().catch((e) => { console.error('clout lint failed:', e.message); process.exit(2); });
