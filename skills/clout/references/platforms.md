# platforms.md

Where each cut goes, how long it runs, and exactly what the copy file looks like. This is the map from the `videos/`, `images/`, and `copy/` folders to the actual post. Read the spec table, then grab the copy template for your target. Every number here is a hard boundary the renderer and `lint.mjs` already assume.

---

## 1. The spec table

| Platform | Video file + dims | Duration | Autoplay muted? | Caption safe-zone | Copy file + rules | Hard caps |
|---|---|---|---|---|---|---|
| **X / Twitter** | `master_1x1.mp4` 1080x1080 (fallback `master_16x9.mp4`) | <=45s ideal, 140s absolute | Yes, in-feed | ~10% above bottom, clear of scrubber | `copy/x.md` — <=280-char post, optional thread, 1:1 default | 280 chars/post, 512MB, 140s, alt-text <=1000 |
| **LinkedIn** | `master_9x16.mp4` reframed to 4:5 1080x1350 (use `master_1x1` if no 4:5) | <30s (awareness) | Yes, muted | ~10% above bottom | `copy/linkedin.md` — <=140-char hook before "See more", 1300-1900 body, attach `captions/captions.srt` | 140-char hook, ~3000 char post, 10min video |
| **Hacker News** | none — link only | n/a | n/a | n/a | `copy/hackernews.md` — `Show HN: <Product> - <plain use case>`, one number, one trade-off | Title <=80 chars, NO `!`, NO superlatives, NO version hype |
| **Product Hunt** | `master_16x9.mp4` + `images/poster.jpg` as first gallery item | gallery video autoplays muted | Yes, muted | 16:9 ~10% above bottom | `copy/producthunt.md` — tagline <=50, description <=260, first comment <=800 | Tagline 50, desc 260, comment 800, gallery imgs <3MB |
| **Reddit** | `master_9x16.mp4` or `master_1x1.mp4` (native upload) | full cut ok | Yes, muted | 9:16 lower-middle (see below) | `copy/reddit.md` — build-log voice, link LAST, per-sub note | 90/10 rule; link in body not title; obey sub self-promo rules |
| **Discord** | `discord_720p.mp4` 1280x720 (pre-sized <10MB) | full cut | Yes, muted inline | 16:9 ~10% above bottom | `copy/discord.md` — casual, one line + drop the file | <10MB free-tier inline (that's why `discord_720p` exists) |
| **TikTok / Reels / Shorts** | `master_9x16.mp4` 1080x1920; `teaser_9x16.mp4` for the short cut | 15-45s; teaser <=15s | Yes, muted | **lower-middle ~65% down**; clear bottom ~484px + right rail ~140px | reuse `copy/x.md` hook + hashtags | 1080x1920, burned captions mandatory |
| **GitHub README** | `images/clout.gif` ONLY (~700px, 12fps) | loop, <5s feel | n/a (GIF) | keep text in upper 2/3 | pull one line from `copy/hackernews.md` | `<video>` tag is stripped by GitHub — GIF only, <10MB |
| **OG / social card** | `images/og.jpg` 1200x630 (static) | n/a | n/a | product legible at 2s, title upper-left | drawn from `share-copy.txt` | 1200x630, <1MB, product visible <2s |

**Master ratio is 9:16.** Everything else is a reframe. If a platform's ideal ratio isn't in the default set (`16:9, 1:1, 9:16`), pick the closest and let captions ride the correct safe-zone for the reframed dims — don't stretch.

### The one safe-zone rule people break
9:16 UI chrome eats the frame. TikTok/Reels/Shorts stack the caption/CTA/right-rail over your bottom **484px** and right **140px**. So burned captions on `master_9x16` and `teaser_9x16` sit at **~65% down (lower-middle)**, never the true bottom. For 16:9 and 1:1 the only obstruction is the scrubber, so captions sit **~10% above bottom**. The renderer already places them there — don't second-guess it, just don't add your own overlay text in the danger strip.

---

## 2. Copy templates

Running example throughout: **pgpeek**, a fictional CLI that finds your slowest Postgres query by reading your test-suite logs. Ledger tokens available: `one Go binary`, `80ms`, `N+1`, `no agent`, `reads your test logs`, `p99 in the terminal`. Every template below spends at least one of these — that's the specificity law, not decoration.

### `copy/x.md`
Structure: hook post (<=280), then optional numbered thread. First line is the whole pitch; assume the video is muted and half-watched.

```
# x.md

## post
pgpeek finds your slowest Postgres query by reading your test logs.
one Go binary, no agent, no dashboard. it just prints the N+1 you shipped.

## thread
1/ every APM wants a daemon, an account, and $200/mo. pgpeek wants your log file.
2/ run your tests, pipe them in, get p99 per query in the terminal in ~80ms.
3/ it flags N+1s before they hit prod. that's the whole product.
4/ MIT, single binary. link in reply.

## alt-text
Terminal running `pgpeek watch`; output lists Postgres queries sorted by p99, top row flagged as an N+1 with a 340ms total.
```

Rules: no thread longer than it needs to be. Alt-text describes the *video's key frame*, not the product pitch. Ledger token in the first post (here: `one Go binary`, `N+1`).

### `copy/linkedin.md`
Structure: the <=140-char hook (everything before "See more"), then a 1300-1900 char body, then attach `captions.srt`. Captions on LinkedIn are worth +32% watch time — the `.srt` attach is not optional.

```
# linkedin.md

## hook  (<=140 chars, shown before "See more")
We kept shipping N+1 queries no test caught. So we built a tool that reads the test logs.

## body  (1300-1900 chars)
pgpeek is a single Go binary that watches your test suite's Postgres logs and
prints your slowest query by p99, right in the terminal. No agent to install,
no dashboard to log into, no monthly seat.

The honest version: it won't catch a slow query your tests never exercise. If a
code path has no test, pgpeek has nothing to read. We think that's a fair trade
for zero setup and an 80ms run.

Here's what changed for us: N+1s used to surface in prod dashboards a week after
merge. Now they surface in CI, in the PR, before review. Same signal, moved left.

Video is 22 seconds, captions burned in. Full write-up and the binary in comments.

## attach
captions/captions.srt

## first-comment
Repo + install (one line): [link]
```

Rules: the body carries the honest limitation (technical readers reward it). Link goes in the first comment, not the body — LinkedIn suppresses reach on posts with outbound links in-body.

### `copy/hackernews.md`
The de-hyped one. Title is `Show HN: <Product> - <plain use case>`. **No exclamation marks, no superlatives ("fastest", "revolutionary", "best"), no version numbers, no "just launched".** One concrete number, one honest trade-off. `lint.mjs` fails the build if the title carries hype.

```
# hackernews.md

## title  (<=80, no !, no superlatives, no version)
Show HN: pgpeek - find your slowest Postgres query from test-suite logs

## body
I got tired of N+1 queries surfacing in prod APM a week after merge, so I wrote
a small Go binary that reads the Postgres logs your test suite already produces
and prints each query sorted by p99. One binary, no agent, runs in about 80ms.

Trade-off worth stating up front: it only sees queries your tests actually
exercise. Untested code paths are invisible to it. For us that covered the
queries that mattered, but it's not an APM replacement.

Repo: [link]. It's MIT. Happy to answer questions about the log-parsing approach.
```

Rules: first person, builder tone. The trade-off is a sentence, not a disclaimer. Exactly one number (`80ms`). If you're tempted to write "blazingly fast" — don't; the register *is* the credibility.

### `copy/producthunt.md`
Structure: tagline <=50, description <=260, first comment <=800. The `poster.jpg` is the gallery lead and must answer "what is this?" in under 2 seconds.

```
# producthunt.md

## tagline  (<=50 chars)
Find your slowest query from your test logs

## description  (<=260 chars)
pgpeek is a single Go binary that reads your test suite's Postgres logs and
prints every query by p99 in the terminal. Catches N+1s in CI, before prod.
No agent, no dashboard, no seat. MIT.

## first-comment  (<=800 chars)
Maker here. I built pgpeek because N+1 queries kept reaching prod a week after
merge, when the APM finally noticed. pgpeek moves that signal into CI: run your
tests, pipe the Postgres logs in, get p99 per query in ~80ms.

Honest limit: it only sees queries your tests run. No test, no signal. It's not
an APM, it's a fast pre-prod check.

Would love feedback on the log-parsing heuristics and which frameworks to
support next.
```

Rules: tagline is a use case, not a slogan. Description spends a ledger token in the first sentence. Gallery images <3MB each; the video autoplays muted so `poster.jpg` carries the first impression.

### `copy/reddit.md`
Anti-marketing. Build-log voice, first person, link **last**, obey the 90/10 rule (90% substance, 10% promotion). Each subreddit gets its own note because self-promo rules differ.

```
# reddit.md

## title
I built a CLI that finds your slowest Postgres query by reading test-suite logs

## body
Been fighting N+1 queries that no test caught and that our APM only flagged in
prod a week later. So over a few weekends I wrote pgpeek: it reads the Postgres
logs your test suite already emits and prints every query sorted by p99, right
in the terminal. One Go binary, runs in ~80ms, no agent.

What it doesn't do: it can't see a query your tests never run. Untested path,
no signal. I'm fine with that trade for zero setup, but calling it out so nobody
expects APM coverage.

The log-parsing was the fiddly part — happy to get into how it handles
multi-line statements if anyone cares.

Code's MIT if you want to poke at it: [link]

## per-sub
- r/programming: lead with the log-parsing problem, link last, expect skepticism
- r/rust or r/golang: talk implementation (single binary, parser), not pitch
- r/PostgreSQL: focus on the p99/N+1 detection, note it's not an APM
- always check the sub's self-promo rule before posting; some require a flair
```

Rules: the link is the *last* line of the body and never in the title. The post reads like a dev talking to devs, not an announcement.

### `copy/discord.md`
Casual. One line, drop `discord_720p.mp4` inline. It's pre-sized under 10MB so it plays without a paywall on free-tier servers.

```
# discord.md

## message
made a little Go binary that finds your slowest Postgres query from test logs —
catches N+1s in CI, ~80ms, no agent. clip's attached, repo in thread 👇

## attach
videos/discord_720p.mp4
```

### `share-copy.txt` + OG card
`share-copy.txt` is the grab-bag: the one-line pitch, the URL, and a couple of ledger tokens, so you never rewrite the hook per surface. `images/og.jpg` (1200x630) renders the product legible at 2 seconds with the title upper-left — it's what shows when any of the above links unfurl.

```
pgpeek — find your slowest Postgres query from your test logs. one Go binary, ~80ms, no agent. [link]
```

---

## 3. The posting playbook (`playbook.md`)

`playbook.md` ships in the kit root and tells the human exactly what to do with the folder. It contains:

1. **File-to-platform map** — a table: "posting to X? upload `videos/master_1x1.mp4`, paste `copy/x.md`, add the alt-text." Same for every row in section 1. No guessing which file goes where.
2. **Native-upload-beats-link, every time** — Upload the `.mp4` directly to X/LinkedIn/Reddit/Discord. Do NOT post a YouTube/Loom link. Native video autoplays muted in-feed and gets 3-10x the reach of a link card. The whole kit exists so you never have to link out.
3. **Safe-zone caveats** — remind the poster that the 9:16 cuts already keep captions above the TikTok/Reels/Shorts UI strip (bottom 484px / right 140px), so don't add platform stickers or text over the lower-middle. For 16:9/1:1, keep platform overlays off the bottom 10%.
4. **Caption/attach reminders** — LinkedIn: attach `captions/captions.srt` (the +32% watch bump). Everywhere else captions are already burned in, so muted autoplay still reads.
5. **Order of operations** — suggested sequence (e.g. Show HN + Product Hunt same morning, X/LinkedIn native video, Reddit build-log later, Discord to your own community first) with the one-number/one-trade-off reminder for HN.
6. **The GIF exception** — GitHub README takes `images/clout.gif` only; the `<video>` tag is stripped by GitHub's renderer. Keep it <10MB.

---

## 4. The copy must pass lint

`scripts/lint.mjs` runs over every file in `copy/` before the kit is called done. It enforces:

- **>=1 ledger token per file.** Every piece of copy must name at least one concrete thing pulled from the project's ledger — a number (`80ms`), a real noun (`one Go binary`), a specific behavior (`N+1`). Zero tokens = fail. This is the specificity law applied to text.
- **No buzzwords.** `revolutionary`, `game-changing`, `seamless`, `leverage`, `synergy`, `next-gen`, `10x`, `AI-powered` (unqualified), and friends are rejected. If it could describe any product, it describes none.
- **HN has extra rules.** `hackernews.md` title fails on any `!`, any superlative, or any version string (`v2`, `2.0`, `launch`). Show HN titles are `Show HN: <Product> - <plain use case>` and nothing louder.
- **Char caps are checked.** PH tagline <=50, PH desc <=260, PH comment <=800, X post <=280, LinkedIn hook <=140, HN title <=80. Over the cap = fail, not a warning.

If lint fails, fix the copy — do not loosen the lint. The restraint register is the product's credibility with engineers; a single buzzword reads as ad-energy and costs you the muted, skeptical viewer you were built to win.