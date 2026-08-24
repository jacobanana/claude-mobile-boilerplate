#!/usr/bin/env node
// Render marketing/infographic.html to a PNG, filling it from the real files.
//
// The two substitutions are the point: the stylesheet and the drawing are read
// off disk at render time, never pasted into the template. Change the diagram
// or a colour token on the site and the next render of this image agrees with
// it — the same invariant the page itself is built on.
//
//   node marketing/render-infographic.mjs [--out <png>] [--scale 2]

import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..');

// LinkedIn's tallest portrait that is shown uncropped in the feed.
const WIDTH = 1200;
const HEIGHT = 1500;

const opt = { out: resolve(repo, 'marketing/linkedin-infographic.png'), scale: 2 };
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') opt.out = resolve(args[++i]);
  else if (args[i] === '--scale') opt.scale = Number(args[++i]);
  else {
    console.error(`unknown option: ${args[i]}`);
    process.exit(2);
  }
}

// Playwright lives beside the app-screenshots skill, never in the app's own
// dependencies, so resolve it from there rather than installing a second copy.
const skillDir = resolve(repo, '.claude/skills/app-screenshots/scripts');
function loadPlaywright() {
  const req = createRequire(resolve(skillDir, 'noop.mjs'));
  try {
    return req('playwright');
  } catch {
    console.error('installing playwright beside the app-screenshots skill (first run)...');
    execSync('npm install --no-audit --no-fund', {
      cwd: skillDir,
      stdio: 'inherit',
      env: { ...process.env, PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: process.env.PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD ?? '1' },
    });
    return req('playwright');
  }
}

const html = readFileSync(resolve(here, 'infographic.html'), 'utf8')
  .replaceAll('{{styles}}', () => readFileSync(resolve(repo, 'src/styles.css'), 'utf8'))
  .replaceAll('{{system}}', () => readFileSync(resolve(repo, 'src/illustrations/system.svg'), 'utf8'));

// Same ladder as the app-screenshots skill: the pinned browser first, then
// whatever chromium the container actually shipped.
async function launch() {
  const { chromium } = loadPlaywright();
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    '/opt/pw-browsers/chromium',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ].filter(Boolean);
  try { return await chromium.launch(); } catch { /* fall through to explicit paths */ }
  for (const executablePath of candidates) {
    try { return await chromium.launch({ executablePath }); } catch { /* next */ }
  }
  throw new Error('no launchable chromium found — set PLAYWRIGHT_CHROMIUM_EXECUTABLE');
}

const browser = await launch();
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: opt.scale,
  // The sheet is a light-mode image wherever it is posted; the stylesheet it
  // borrows would otherwise follow the runner's own preference.
  colorScheme: 'light',
});
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);

mkdirSync(dirname(opt.out), { recursive: true });
await page.locator('.sheet').screenshot({ path: opt.out });
await browser.close();

// Handy when the layout is off and the PNG is not enough to see why.
const debug = resolve(repo, '.dev/linkedin-infographic.html');
mkdirSync(dirname(debug), { recursive: true });
writeFileSync(debug, html);

console.log(opt.out);
