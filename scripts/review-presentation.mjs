import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout } from 'node:timers/promises';

const browserModule = process.env.PLAYWRIGHT_MODULE || join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs');
const { chromium } = await import(pathToFileURL(browserModule).href);
const port = process.env.REVIEW_PORT || '3119';
const url = process.env.REVIEW_URL || `http://127.0.0.1:${port}`;
const output = resolve('output/preview/presentation');
await mkdir(output, { recursive: true });
const server = process.env.REVIEW_URL ? null : spawn(process.execPath, [resolve('node_modules/next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', port], { stdio: 'inherit' });
let browser;
const errors = [];
const results = [];

try {
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    try { if ((await fetch(`${url}/ar`)).ok) { ready = true; break; } } catch {}
    await setTimeout(250);
  }
  assert.ok(ready, 'The review server is ready');
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  for (const [language, width, height] of [['ar', 1440, 1000], ['en', 1440, 900], ['en', 1280, 720], ['ar', 375, 812], ['en', 390, 844], ['ar', 844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto(`${url}/${language}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.querySelector('.motion-site').dataset.motionReady === 'true');
    const word = page.locator('.hero-word > span');
    assert.equal(await word.evaluate((element) => getComputedStyle(element).animationName), 'unique-word-drift');
    const before = await word.evaluate((element) => getComputedStyle(element).transform);
    await page.waitForFunction((before) => getComputedStyle(document.querySelector('.hero-word > span')).transform !== before, before);
    const cta = await page.locator('.hero-start').boundingBox();
    const hero = await page.locator('.hero').boundingBox();
    assert.ok(cta.x + cta.width / 2 > width / 2, 'The primary action is on the right');
    assert.ok(cta.y > hero.y + hero.height / 2, 'The primary action is in the lower half');
    assert.ok(cta.height >= 60, 'The primary action is large enough');
    assert.ok(await page.locator('#hero-heading').evaluate((element) => parseFloat(getComputedStyle(element).fontSize) <= 38), 'The introduction stays compact in both languages');
    if (width > 960) assert.ok(cta.y + cta.height <= height, 'The primary action is visible in the first desktop viewport');
    const nav = await page.locator('.presentation-nav').boundingBox();
    assert.ok(cta.y + cta.height <= nav.y || cta.x >= nav.x + nav.width || cta.y >= nav.y + nav.height, 'The chapter navigation does not cover the action');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow');
    await page.screenshot({ path: join(output, `hero-${language}-${width}.png`), animations: 'disabled' });
    await page.locator('.chapter-next').click();
    await page.waitForFunction(() => location.hash === '#about' && document.querySelector('.chapter-count').textContent.startsWith('02'));
    await page.waitForFunction(() => Math.abs(document.querySelector('#about').getBoundingClientRect().top - 95) < 8);
    await page.screenshot({ path: join(output, `about-${language}-${width}.png`), animations: 'disabled' });
    const backgrounds = await page.locator('#main > section').evaluateAll((sections) => sections.map((section) => getComputedStyle(section).backgroundColor));
    assert.ok(backgrounds.every((background) => background === 'rgba(0, 0, 0, 0)'), 'Every scene shares the continuous background');
    await page.locator('.chapter-previous').click();
    await page.waitForFunction(() => location.hash === '#home' && document.querySelector('.chapter-count').textContent.startsWith('01'));
    await page.locator('.hero-start').click();
    await page.waitForFunction(() => location.hash === '#contact' && document.querySelector('.chapter-count').textContent.startsWith('08'));
    await page.locator('input[name="name"]').focus();
    assert.ok(await page.locator('input[name="name"]').isVisible());
    results.push({ language, width, height, status: 'passed' });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${url}/ar`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('.hero-word > span').evaluate((element) => getComputedStyle(element).animationName), 'none');
  await page.locator('.chapter-next').click();
  await page.waitForFunction(() => location.hash === '#about' && document.querySelector('.chapter-count').textContent.startsWith('02'));
  assert.equal(await page.locator('.motion-site').evaluate((element) => element.style.getPropertyValue('--hero-travel')), '0px');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(`${url}/ar`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'الثيم الداكن', exact: true }).click();
  await page.screenshot({ path: join(output, 'hero-dark.png'), animations: 'disabled' });
  await page.locator('.client-project-preview').first().click();
  await page.waitForURL('**/ar/projects/client-01');
  assert.ok(await page.locator('.profile-heading h1').isVisible());
  await page.goBack();
  await page.waitForURL('**/ar');
  await page.locator('.chapter-next').click();
  assert.deepEqual(errors, [], 'No runtime errors');
  await writeFile(join(output, 'result.json'), JSON.stringify({ status: 'passed', results, errors }, null, 2));
  console.log('Presentation review passed: Arabic/English, desktop/mobile/landscape, independent word motion, CTA positioning, chapter navigation, continuous backgrounds, reduced motion, dark theme, project navigation and browser back.');
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    server.kill('SIGTERM');
    await new Promise((resolve) => server.once('exit', resolve));
  }
}
