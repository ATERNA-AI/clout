# Step 1 — GROUND

Read the project until you can prove what it does. The output of this step is a **proof ledger**: the raw material every later step draws from. A vague ledger produces a generic video, so be specific and skeptical.

## What to read, in priority order

1. **`index.html` / the landing page** — page title, hero headline, tagline, section headings, CTA text, testimonials, nav. The voice and story.
2. **`styles.css` / theme** — the palette (look for `:root` custom properties) and fonts. These become the video's visual identity. See "Extraction" below.
3. **The product *in use*, not just its marketing.** The strongest material is the app doing its job. Read:
   - **Routes / pages / screens** (`app/`, `pages/`, route files) beyond the landing page.
   - **Key feature components** — the upload form, editor, result view, dashboard.
   - **State machines / stores / step components** — how a session progresses.
   - **README "how it works" / "usage"** and any **example/demo** folders with real inputs and outputs.
4. **`README.md`, `package.json`** — name, description, features, stack.
5. **The live deploy**, if there is one — confirm the real copy and the real UI. What the site *says* and what the app *does* can differ; trust the app.

## The proof ledger

Write these down before moving on. This is the gate.

```
PROOF LEDGER — [Project Name]

WHAT IT DOES (one sentence, on-screen terms):
  [What actually happens when someone uses it. Not the mission — the mechanism.]

CONCRETE TOKENS (≥5 — real numbers or concrete nouns, no adjectives):
  - [e.g. "renders 3 aspect ratios"]
  - [e.g. "zero proprietary dependencies"]
  - [e.g. "the swipe-to-match card"]
  - [e.g. "$249 flat"]
  - [e.g. "12 metros"]

THE MONEY SHOT (exactly one):
  [The single most capturable on-screen moment — the result appearing, the
   transform completing, the match animation, the number counting up. This is
   the video's center of gravity.]

STRONGEST VISUAL:
  [The best pure-visual asset if there's no flow: a hero card, a diagram, a
   palette moment, a device mock.]

FUNNIEST / MOST IMPRESSIVE CLAIM (verbatim):
  [The one line from the product that earns a reaction. Quote it exactly.]

USER FLOW WORTH SHOWING (entry → key action → result, or "none — landing-only"):
  - [e.g. "drop a video → progress fills → 3 vertical clips appear"]

ONE HONEST LIMITATION:
  [Technical audiences reward candor. What it doesn't do yet, or the trade-off.
   This becomes the credibility beat in HN/Reddit copy — never hidden.]

VISUAL IDENTITY (exact values):
  - Background: [exact color]
  - Text: [exact color]
  - Accent: [exact color]  (+ any second accent / gradient)
  - Display font: [name]     Body font: [name]
```

## Extraction

**Colors** — read CSS custom properties first:
```css
:root { --bg: ...; --fg: ...; --accent: ...; }
```
If none exist, take the most-used background, text, and border/accent colors. Record exact values; they go straight into the composition's `:root` overrides.

**Fonts** — look for `font-family` in `:root`/`body`, Google Fonts `<link>` (families are in the URL), or `@import`. Record the display (heading) font and body font separately. If the fonts aren't freely embeddable, pick the closest system/`ui-sans-serif` fallback and note it.

## The specificity check

Draft your one-sentence "what it does" and read it back. If it contains any of: *streamline, seamless, powerful, unlock, cutting-edge, revolutionize, robust, next-gen, elevate, supercharge* — you are describing any product, not this one. Rewrite with the concrete tokens. You can sanity-check working notes with `node scripts/lint.mjs <notes.md>`.

## What to skip

Build artifacts (`dist/`, `.next/`, `build/`), lock files, tests, `.git/`.

## Gate — PROOF LOCK

- [ ] ≥5 concrete tokens in the ledger (numbers or concrete nouns, not adjectives).
- [ ] Exactly one money shot nominated.
- [ ] One honest limitation recorded.
- [ ] Palette + display/body fonts extracted as exact values.
- [ ] Your "what it does" sentence survives the specificity check.

If the product's core action genuinely cannot be shown on screen (a pure backend, a CLI with no visible output), say so now and lean the whole video on the strongest visual + the claim — or tell the user this is a weak candidate for a promo video before spending the run.
