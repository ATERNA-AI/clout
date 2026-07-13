# tones.md — /clout Tone Presets

A tone is a **skin over a fixed skeleton**. It changes energy, word choice, type, transition vocabulary, and pacing feel. It does **not** change the laws (see the last section). Every kit ships the same files, the same ratios, the same muted-first cut. Pick a tone the way you'd pick a font: it sets the register, not the rules.

Seven presets. `default` is the house style and the correct answer 70% of the time. `--tone "<freeform>"` is allowed — treat it as "start from the nearest preset, bend the surface, keep every law."

The through-line for a **dev launch video** is understated high-craft: Linear, Raycast, Cursor. Engineers have a finely tuned ad-detector and they will bounce the instant a video smells like it's selling to them. When in doubt, pull energy **down**, not up.

---

## default — the restrained one (Linear / Raycast register)

The house style. If nobody chose a tone, this is what ships.

| | |
|---|---|
| **Energy** | Low and confident. Nothing bounces. Nothing whooshes. The product is the special effect. |
| **Voice** | Declarative, spare, engineer-to-engineer. Short sentences. Real nouns. Zero adjectives that a spec sheet wouldn't use. |
| **Typography** | Inter, tight tracking, generous negative space. One weight for body, one for emphasis. Captions white + 2px outline, never a rainbow. |
| **Pacing** | 6–8 scenes, ~3–4s each. 22–30s total. Calm cadence, one idea per scene. |

**Hook style** — state the job, show the product doing it. No question, no shock.
> `Deploys in one command.`
> (cut is already on the terminal; the command is mid-flight)

**Highlight style** — a single underline or a 1px box drawn around the exact token that matters. It appears, it holds, it leaves.
> highlight the literal `--prod` flag as the deploy fires. Nothing else moves.

**Outro style** — wordmark, one line, the URL. Held 2.5s, dead still except a caret blinking.
> `clout.dev` — that's it.

**Transitions** — hard cuts and 120ms cross-dissolves. Nothing with a direction or a sound.

**When to use** — dev tools, infra, CLIs, anything sold to skeptics. The default because restraint reads as competence.

---

## polished — the keynote

Default with a tailored suit. Still calm, but every frame is grid-perfect and the timing is musical.

| | |
|---|---|
| **Energy** | Composed and premium. Apple-keynote stillness with intent behind every move. |
| **Voice** | Confident, complete sentences, benefit-forward but never hype. "You" is allowed here. |
| **Typography** | Inter or a refined grotesque, precise optical alignment, subtle kerning on the wordmark. |
| **Pacing** | 7–9 scenes, ~3.5s each. 26–34s. Everything lands on the beat. |

**Hook style** — a clean promise, delivered like it's obvious.
> `Ship review from the diff. Not the doc.`

**Highlight style** — soft glow or a smooth scale-in on the hero UI element, easing in over ~300ms. Elegant, never bouncy.

**Outro style** — logo lockup fades up on a clean field, tagline beneath, CTA held.
> `clout — the launch kit for shipped work.`

**Transitions** — measured cross-dissolves (200–300ms), matched cuts on motion, one hero push-in.

**When to use** — funding announcements, flagship launches, anything going in front of buyers who expect production value.

---

## yc-parody — the Demo Day roast

Startup-speak turned up to absurd and winked at. The joke is the genre, not your product. Use sparingly — it can read as unserious if the audience isn't in on it.

| | |
|---|---|
| **Energy** | Fast, punchy, self-aware. The pacing of a pitch that knows it's a bit. |
| **Voice** | TAM-brained buzzword salad, immediately undercut by a real, specific thing. "X for Y" framing encouraged. |
| **Typography** | Bold sans, big claim cards, deliberately over-confident. |
| **Pacing** | 8–11 scenes, ~2–2.8s each. 22–28s. Kinetic. |

**Hook style** — the most grandiose framing possible, then the deflation.
> `We're building Tinder for horses.`
> `(the matching engine is real. it works. we are not joking about the engine.)`

**Highlight style** — a giant animated arrow and a `↑ 400%` stat card slamming in, then a small honest asterisk under it.

**Outro style** — fake-humble mission statement, real URL.
> `Reinventing hay logistics for the next billion horses. → stablematch.io`

**Transitions** — quick zoom-punches and slam cuts, one intentional jump-cut for comic timing.

**When to use** — dev-culture audiences (HN, X), meme-fluent launches, side projects where the humor IS the marketing. Never for enterprise buyers.

---

## chaotic — the caffeinated jump-cut

Maximum kinetic energy. Fast, loud-looking (still works muted), meme-adjacent. High risk, high scroll-stop.

| | |
|---|---|
| **Energy** | Frenetic. Something changes every beat. Built to survive a thumb moving at speed. |
| **Voice** | Fragments. ALL-CAPS bursts. Reaction-caption energy. |
| **Typography** | Chunky, high-contrast, caption-forward. Word-by-word reveals doing heavy lifting. |
| **Pacing** | 10–14 scenes, ~1.5–2.2s each. 18–26s. Nothing sits still. |

**Hook style** — a hard pattern-interrupt in the first second.
> `i automated my entire job and nobody noticed`

**Highlight style** — snap-zoom onto the payoff, caption punches in word-by-word, a `✅` stamps on.

**Outro style** — rapid-fire recap of three specific wins, then URL slammed on frame.
> `one command. zero yaml. it's free. → clout.dev`

**Transitions** — jump cuts, whip-pans, snap-zooms, glitch flashes (kept ≤80ms so nothing feels broken).

**When to use** — short-form feeds (TikTok/Reels/Shorts), teaser cuts, consumer or prosumer products, when reach > prestige. This is the natural register for `teaser_9x16.mp4`.

---

## deadpan — the dry one

The funniest tone if you land it. Flat affect, understated to the point of comedy. Lets the product be absurdly good while the copy refuses to be impressed.

| | |
|---|---|
| **Energy** | Deliberately flat. Almost too slow. The stillness is the joke. |
| **Voice** | Bone-dry, matter-of-fact, mild understatement. Never explains the joke. |
| **Typography** | Plain, unbothered, monospace-friendly. No emphasis theatrics. |
| **Pacing** | 6–8 scenes, ~3.5–4s each (right up to the 4s ceiling). 24–30s. |

**Hook style** — undersell something impressive.
> `It does taxes. We didn't want to make a big deal of it.`

**Highlight style** — a tiny, almost apologetic underline under the one number that's quietly insane.
> a small tick next to `1.2M rows / 40ms`. No fanfare.

**Outro style** — anticlimax as the closer.
> `Anyway. It's on GitHub.` → `clout.dev`

**Transitions** — plain hard cuts, held beats, the occasional slow fade. Never anything energetic.

**When to use** — dev humor, mature products that don't need to try, HN and X where try-hard energy dies. Pairs beautifully with a genuinely strong demo.

---

## cinematic — the trailer

Moody, atmospheric, movie-trailer gravity. Slow builds, dramatic reveals. Highest craft ceiling and the easiest to overcook.

| | |
|---|---|
| **Energy** | Building tension → release. Slow start, one big payoff moment. |
| **Voice** | Sparse, weighty, one word per card. Lets silence and image carry it. |
| **Typography** | Large, let-spaced serif or wide grotesque, fades on black, single lines. |
| **Pacing** | 7–9 scenes, ~3–4s each with one held hero beat. 28–36s. |

**Hook style** — atmosphere first, product as the reveal.
> `Every deploy was a gamble.` (dark frame, slow push toward a terminal)

**Highlight style** — a slow bloom of light on the hero UI at the crest, everything else falling to shadow.

**Outro style** — wordmark rises from black, a single line beneath, long hold.
> `clout.` … `ship like you mean it.`

**Transitions** — long cross-dissolves (300–500ms), fades to black, slow push-ins and parallax. One cut-to-silence for drama.

**When to use** — flagship reveals, brand films, big-swing launches, a hero video for the homepage. Overkill for a CLI patch release.

---

## app-store — the feature carousel

Structured, benefit-per-frame, the visual grammar of an App Store preview. Each scene sells one capability with a clean caption. Reliable, legible, a little corporate — that's the point.

| | |
|---|---|
| **Energy** | Upbeat, tidy, reassuring. Consumer-friendly without being loud. |
| **Voice** | Benefit-led feature captions. Verb-first. "Track. Split. Settle." |
| **Typography** | Rounded, friendly sans, big legible captions, device-frame-adjacent layouts. |
| **Pacing** | 6–8 scenes, ~3–3.5s each, one feature per scene. 22–28s. |

**Hook style** — the headline benefit as a title card, product already visible behind it.
> `Split any bill in three taps.`

**Highlight style** — caption chip animates in beside the feature it names; a pill or check accents the result.
> `Settled ✓` slides in as the balance hits zero.

**Outro style** — availability + CTA, App Store cadence.
> `Free on the web. → clout.dev`

**Transitions** — clean horizontal slides between features, gentle fades, one card flip. Carousel logic — everything moves the same direction.

**When to use** — consumer apps, mobile products, anything with 4–6 discrete features that each deserve a beat. The safe pick when the audience isn't developers.

---

## Tone → scene count / pacing

| Tone | Scenes | Sec / scene | Total | Cadence |
|---|---|---|---|---|
| default | 6–8 | 3–4s | 22–30s | calm, one idea/scene |
| polished | 7–9 | ~3.5s | 26–34s | musical, on-beat |
| yc-parody | 8–11 | 2–2.8s | 22–28s | punchy |
| chaotic | 10–14 | 1.5–2.2s | 18–26s | frenetic |
| deadpan | 6–8 | 3.5–4s | 24–30s | slow, held |
| cinematic | 7–9 | 3–4s (+1 held hero) | 28–36s | build → release |
| app-store | 6–8 | 3–3.5s | 22–28s | tidy, one feature/scene |

Hard ceiling regardless of tone: **no static shot > 4s** (see laws). deadpan and cinematic live closest to that line — respect it. `teaser_9x16.mp4` runs shorter than the master no matter the tone; chaotic pacing is its default.

## Tone → transition vocabulary

| Tone | Reach for | Never |
|---|---|---|
| default | hard cut, 120ms cross-dissolve | anything directional or sound-linked |
| polished | 200–300ms dissolve, matched cut on motion, one hero push-in | jump cuts, glitches |
| yc-parody | zoom-punch, slam cut, one comic jump-cut | slow moody fades |
| chaotic | jump cut, whip-pan, snap-zoom, ≤80ms glitch flash | long dissolves, stillness |
| deadpan | hard cut, held beat, occasional slow fade | whooshes, zooms, anything eager |
| cinematic | 300–500ms dissolve, fade-to-black, slow push-in/parallax, one cut-to-silence | snap-zooms, jump cuts |
| app-store | horizontal slide, gentle fade, one card flip | random-direction cuts, glitches |

Transitions inherit tone; **captions and safe zones do not.** A whip-pan in chaotic still lands its caption in the 9:16 lower-middle safe zone, clear of the bottom ~484px and the right rail ~140px.

---

## Tone changes surface, never the laws

Every preset — and every freeform `--tone` — ships a cut that passes all five. No exceptions, no "but the vibe called for it." If a tone choice threatens a law, the law wins and you soften the tone.

| Law | What it means | Holds under every tone because |
|---|---|---|
| **Muted-first** | The cut communicates with the sound off. Captions are burned in; audio is garnish (music bed ≤0.3, mix to −14 LUFS by the renderer). 80–92% of feed views are muted. | cinematic's "silence" still carries burned-in captions; chaotic isn't loud, it's *visually* loud. If it only works with sound, it doesn't work. |
| **Reading-time** | Captions ≤2 lines, ≤42 chars/line, phrase-boundary breaks, on screen long enough to read. | deadpan's slow cards and chaotic's word-by-word reveals both obey the same char budget. Fast tone ≠ unreadable. |
| **First-frame-is-product** | Frame 0 shows the actual thing. `poster.jpg` and `og.jpg` are pulled from a product frame. Pattern-interrupt lands at 0.8–1.2s, payoff ≤2.5s. | cinematic's "moody open" still opens *on the product in shadow*, not a black title card. No logo-first intros in any tone. |
| **Specificity** | ≥1 concrete token per cut — a real command, number, filename, result. Zero buzzwords standing alone. | yc-parody may *say* "Tinder for horses," but the frame shows the real matching engine. The joke rides on a true thing. |
| **No static shot > 4s** | Something meaningful changes every ≤4s. Target ≥65% 3s retention. | deadpan and cinematic hold the longest and still cap at 4s. "Still" is a look, not a frozen frame. |

Restraint is the baseline, not a tone. `default` is the most restrained; `chaotic` and `yc-parody` spend the most energy — but all seven answer to the same five laws and ship the same kit. Pick the surface. Keep the skeleton.