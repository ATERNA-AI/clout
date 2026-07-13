// Resolve a headless Chromium page from whatever is installed, in order of
// preference: Playwright (bundled Chromium) -> Puppeteer (auto-downloaded
// Chromium) -> a system Chrome/Chromium binary driven by Puppeteer-core.
// This keeps /clout render truly self-contained: no proprietary CLI, no cloud.

const CHROME_PATHS = [
  process.env.CLOUT_CHROME,
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);

async function firstExisting(paths) {
  const { access } = await import('node:fs/promises');
  for (const p of paths) {
    try {
      await access(p);
      return p;
    } catch {
      /* keep looking */
    }
  }
  return null;
}

const LAUNCH_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--force-color-profile=srgb',
  '--hide-scrollbars',
  '--disable-gpu',
  // Deterministic rendering: fixed timezone + disable throttling of bg timers.
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
];

/**
 * Returns { engine, page, close }.
 * page exposes: goto(url), evaluate(fn, arg), addInitScript(fn), screenshot({clip})->Buffer, setViewport(...)
 */
export async function launchPage({ width, height, scale = 1 }) {
  const notes = [];

  // 1. Playwright (bundled Chromium — most self-contained when its browser is
  //    installed). If the package is present but the browser binary is missing,
  //    fall through to the other backends rather than failing the render.
  try {
    const { chromium } = await import('playwright');
    try {
      const browser = await chromium.launch({ args: LAUNCH_ARGS });
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: scale,
        timezoneId: 'UTC',
        reducedMotion: 'no-preference',
      });
      const page = await context.newPage();
      return { engine: 'playwright', page: wrapPlaywright(page), close: () => browser.close() };
    } catch (launchErr) {
      notes.push(
        /Executable doesn't exist|install/i.test(String(launchErr))
          ? 'playwright present but Chromium not installed (npx playwright install chromium)'
          : `playwright launch failed: ${String(launchErr).split('\n')[0]}`,
      );
    }
  } catch {
    /* playwright not installed — fine, try the next backend */
  }

  // 2. Puppeteer (full — ships its own Chromium) or puppeteer-core + system Chrome.
  const chromePath = await firstExisting(CHROME_PATHS);
  for (const mod of ['puppeteer', 'puppeteer-core']) {
    try {
      const puppeteer = (await import(mod)).default;
      const launchOpts = { args: LAUNCH_ARGS, headless: true };
      if (mod === 'puppeteer-core') {
        if (!chromePath) continue;
        launchOpts.executablePath = chromePath;
      } else if (chromePath && process.env.CLOUT_CHROME) {
        launchOpts.executablePath = chromePath;
      }
      const browser = await puppeteer.launch(launchOpts);
      const page = await browser.newPage();
      await page.setViewport({ width, height, deviceScaleFactor: scale });
      return {
        engine: mod,
        page: wrapPuppeteer(page),
        close: () => browser.close(),
      };
    } catch {
      /* try next */
    }
  }

  throw new Error(
    "No headless browser available. Install one of:\n" +
      "  npm i -D playwright && npx playwright install chromium   (recommended)\n" +
      "  npm i -D puppeteer\n" +
      "Or point CLOUT_CHROME at a Chrome/Chromium binary and: npm i -D puppeteer-core\n" +
      `Checked system paths: ${CHROME_PATHS.join(', ')}\n` +
      (notes.length ? `Notes: ${notes.join('; ')}` : ''),
  );
}

function wrapPlaywright(page) {
  return {
    goto: (url) => page.goto(url, { waitUntil: 'networkidle' }),
    evaluate: (fn, arg) => page.evaluate(fn, arg),
    addInitScript: (fn, arg) => page.addInitScript(fn, arg),
    waitForFunction: (fn, arg) => page.waitForFunction(fn, arg, { timeout: 30000 }),
    screenshot: (clip) => page.screenshot(clip ? { clip } : {}),
  };
}

function wrapPuppeteer(page) {
  return {
    goto: (url) => page.goto(url, { waitUntil: 'networkidle0' }),
    evaluate: (fn, arg) => page.evaluate(fn, arg),
    addInitScript: (fn, arg) => page.evaluateOnNewDocument(fn, arg),
    waitForFunction: (fn, arg) =>
      page.waitForFunction(fn, { timeout: 30000 }, arg),
    screenshot: (clip) => page.screenshot(clip ? { clip } : {}),
  };
}
