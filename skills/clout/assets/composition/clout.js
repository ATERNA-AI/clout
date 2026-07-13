/*
 * clout.js — the self-contained composition engine.
 *
 * A seek-driven timeline: every visual property is a pure function of the
 * current frame, so `clout render` can screenshot frame N deterministically and
 * ffmpeg muxes the frames into an MP4. No React, no proprietary runtime, no
 * network. Author a launch video by calling clout.compose({ ...scenes }).
 *
 * Contract the renderer relies on (see scripts/render.mjs):
 *   window.CLOUT      = { fps, width, height, durationInFrames, audio, captions }
 *   window.cloutReady = true            (once fonts + media are loaded)
 *   window.cloutSeek(frame)             (paints exact state for that frame)
 *
 * Preview in a browser: append ?preview to the URL to play in real time.
 */
(function () {
  'use strict';

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // ---- Easings ------------------------------------------------------------
  const Ease = {
    linear: (t) => t,
    inQuad: (t) => t * t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    inOutExpo: (t) =>
      t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
    outBack: (t) => {
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    outElastic: (t) => {
      const c4 = (2 * Math.PI) / 3;
      return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    },
  };

  // ---- interpolate (Remotion-style) --------------------------------------
  // interpolate(frame, [f0,f1,...], [v0,v1,...], { easing, extrapolateLeft, extrapolateRight })
  function interpolate(frame, inRange, outRange, opts) {
    opts = opts || {};
    const easing = opts.easing || Ease.linear;
    const exL = opts.extrapolateLeft || 'clamp';
    const exR = opts.extrapolateRight || 'clamp';
    if (frame <= inRange[0]) {
      if (exL === 'clamp') return outRange[0];
      if (exL === 'identity') return frame;
    }
    if (frame >= inRange[inRange.length - 1]) {
      if (exR === 'clamp') return outRange[outRange.length - 1];
      if (exR === 'identity') return frame;
    }
    let i = 0;
    while (i < inRange.length - 1 && frame > inRange[i + 1]) i++;
    const f0 = inRange[i], f1 = inRange[i + 1];
    const v0 = outRange[i], v1 = outRange[i + 1];
    const span = f1 - f0 || 1;
    const t = easing(clamp((frame - f0) / span, 0, 1));
    return v0 + (v1 - v0) * t;
  }

  // Deterministic PRNG so any "random" jitter is reproducible per frame.
  function rng(seed) {
    let a = seed >>> 0 || 1;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Helper: reveal DOM children one by one across a frame window.
  function stagger(count, startFrame, everyFrames) {
    const arr = [];
    for (let i = 0; i < count; i++) arr.push(startFrame + i * everyFrames);
    return arr; // start frame per item
  }

  // Helper: typewriter — how many characters of `text` are visible at `local`.
  function typed(text, local, startFrame, charsPerFrame) {
    const n = clamp(Math.floor((local - startFrame) * charsPerFrame), 0, text.length);
    return text.slice(0, n);
  }

  // ---- Asset readiness ----------------------------------------------------
  async function whenReady() {
    const jobs = [];
    if (document.fonts && document.fonts.ready) jobs.push(document.fonts.ready);
    document.querySelectorAll('img').forEach((img) => {
      if (!img.complete)
        jobs.push(new Promise((r) => { img.onload = img.onerror = r; }));
    });
    // Give web fonts a beat to paint even after fonts.ready resolves.
    await Promise.all(jobs);
    await new Promise((r) => setTimeout(r, 60));
  }

  // ---- compose ------------------------------------------------------------
  // config: { fps, width, height, background, music, scenes: [...] }
  // scene:  { name, duration(sec), fadeIn?, fadeOut?, crossfade?, caption?,
  //           audio?: [{src,at,volume}], render(root, localFrame, globalFrame, api) }
  function compose(config) {
    const fps = config.fps || 30;
    // The renderer injects window.__CLOUT_SIZE before compose() runs so ONE
    // composition renders at every aspect ratio from a single source of truth.
    // setup()/render() branch on api.aspect to lay out portrait vs landscape.
    const override = window.__CLOUT_SIZE || null;
    const width = (override && override.width) || config.width;
    const height = (override && override.height) || config.height;
    const aspect = width > height ? 'landscape' : width < height ? 'portrait' : 'square';
    document.documentElement.dataset.aspect = aspect;

    const stage = document.getElementById('clout-stage') || document.body;
    stage.style.width = width + 'px';
    stage.style.height = height + 'px';
    if (config.background) stage.style.background = config.background;

    const scenes = config.scenes.map((s) => Object.assign({}, s));
    const dflt = Math.round(0.2 * fps);
    let cursor = 0;
    let carryFadeIn = 0; // overlap carried from the previous scene's crossfade
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      s.durFrames = Math.round(s.duration * fps);
      const overlap = Math.round((s.crossfade || 0) * fps);
      // A crossfade is symmetric: this scene fades OUT over its overlap and the
      // NEXT scene fades IN over the same window, unless a fade is set explicitly.
      s.fadeInF = s.fadeIn != null ? Math.round(s.fadeIn * fps) : carryFadeIn > 0 ? carryFadeIn : dflt;
      s.fadeOutF = s.fadeOut != null ? Math.round(s.fadeOut * fps) : overlap > 0 ? overlap : dflt;
      s.start = cursor;
      s.end = cursor + s.durFrames;
      cursor = s.end - Math.min(overlap, s.durFrames);
      carryFadeIn = overlap;
      // Build the scene DOM container.
      const el = document.createElement('section');
      el.className = 'clout-scene' + (s.class ? ' ' + s.class : '');
      el.dataset.scene = String(i);
      el.style.cssText =
        'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;will-change:opacity,transform;';
      el.style.opacity = '0';
      el.style.display = 'none';
      stage.appendChild(el);
      s.el = el;
      s.built = false;
    }
    const durationInFrames = Math.max.apply(null, scenes.map((s) => s.end));

    // Caption track for muted-autoplay legibility + SRT export.
    const captions = [];
    scenes.forEach((s) => {
      if (s.caption) captions.push({ start: s.start / fps, end: s.end / fps, text: s.caption });
    });
    let capBar = document.getElementById('clout-caption');
    if (!capBar && scenes.some((s) => s.caption)) {
      capBar = document.createElement('div');
      capBar.id = 'clout-caption';
      capBar.className = 'clout-caption';
      stage.appendChild(capBar);
    }

    // Audio: music bed + per-scene sfx -> window.CLOUT.audio for the renderer.
    // Music `from` is a SOURCE in-point (skip a slow intro), not a timeline
    // delay; the bed sits at timeline 0. Per-scene sfx are placed on the
    // timeline via `start`.
    const audio = [];
    if (config.music && config.music.src) {
      audio.push({
        src: config.music.src,
        music: true,
        seek: config.music.from || 0,
        start: 0,
        duration: durationInFrames / fps,
        volume: config.music.volume == null ? 0.3 : config.music.volume,
      });
    }
    scenes.forEach((s) => {
      (s.audio || []).forEach((a) => {
        audio.push({ src: a.src, start: s.start / fps + (a.at || 0), duration: a.duration || 1.5, volume: a.volume == null ? 0.7 : a.volume });
      });
    });

    const api = { interpolate, Ease, clamp, stagger, typed, rng, fps, aspect, width, height };

    function seek(frame) {
      for (const s of scenes) {
        const active = frame >= s.start && frame < s.end;
        if (!active) {
          if (s.el.style.display !== 'none') s.el.style.display = 'none';
          continue;
        }
        if (!s.built && s.setup) { s.setup(s.el, api); s.built = true; }
        s.el.style.display = 'flex';
        const local = frame - s.start;
        const opIn = s.fadeInF > 0 ? clamp(local / s.fadeInF, 0, 1) : 1;
        const opOut = s.fadeOutF > 0 ? clamp((s.durFrames - local) / s.fadeOutF, 0, 1) : 1;
        s.el.style.opacity = String(Ease.inOutQuad(Math.min(opIn, opOut)));
        if (s.render) s.render(s.el, local, frame, api);
      }
      // Captions
      if (capBar) {
        const t = frame / fps;
        const cue = captions.find((c) => t >= c.start && t < c.end);
        if (cue) { capBar.textContent = cue.text; capBar.style.opacity = '1'; }
        else capBar.style.opacity = '0';
      }
    }

    window.CLOUT = { fps, width, height, aspect, durationInFrames, audio, captions };
    window.cloutSeek = seek;

    whenReady().then(() => {
      seek(0);
      window.cloutReady = true;
      // Real-time preview mode: ?preview plays the timeline in the browser.
      if (location.search.indexOf('preview') !== -1) startPreview(fps, durationInFrames, seek);
    });

    return { durationInFrames, scenes, captions };
  }

  function startPreview(fps, total, seek) {
    const start = performance.now ? performance.now() : Date.now();
    // Note: render.mjs freezes performance.now; preview runs in a real browser.
    const realNow = window.__cloutRealNow || (() => Date.now());
    const t0 = realNow();
    function loop() {
      const elapsed = (realNow() - t0) / 1000;
      const frame = Math.floor((elapsed * fps) % total);
      seek(frame);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  window.clout = { compose, interpolate, Ease, clamp, stagger, typed, rng };
})();
