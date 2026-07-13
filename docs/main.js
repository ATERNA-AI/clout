(() => {
  const vid = document.getElementById('demo-vid');
  const muteBtn = document.getElementById('mute-btn');

  // Respect reduced-motion: do not autoplay; show the poster + let the user start it.
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (vid && !reduced) {
    const play = vid.play();
    if (play && play.catch) play.catch(() => {});
  }

  // Mute toggle (feeds are muted, but let a curious viewer hear it).
  if (vid && muteBtn) {
    muteBtn.addEventListener('click', () => {
      vid.muted = !vid.muted;
      muteBtn.setAttribute('aria-pressed', vid.muted ? 'true' : 'false');
      muteBtn.textContent = vid.muted ? 'sound off' : 'sound on';
      muteBtn.setAttribute('aria-label', vid.muted ? 'Unmute demo' : 'Mute demo');
      if (!vid.muted) {
        const p = vid.play();
        if (p && p.catch) p.catch(() => {});
      }
    });
  }

  // Copy buttons (clipboard API needs a secure context; fall back for http dev).
  const legacyCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    document.body.removeChild(ta);
    return ok;
  };

  document.querySelectorAll('.copy[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      let ok = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(text); ok = true; } catch { /* fall through */ }
      }
      if (!ok) ok = legacyCopy(text);
      if (ok) {
        const orig = btn.textContent;
        btn.dataset.state = 'copied'; btn.textContent = 'copied';
        setTimeout(() => { btn.dataset.state = ''; btn.textContent = orig; }, 1600);
      }
    });
  });
})();
