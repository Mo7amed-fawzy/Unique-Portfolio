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
let page;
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
  const cases = process.env.REVIEW_SCOPE === 'story' ? [['ar', 1440, 1000]] : [['ar', 1440, 1000], ['en', 1440, 900], ['en', 1280, 720], ['ar', 375, 812], ['en', 390, 844], ['ar', 844, 390]];
  for (const [language, width, height] of cases) {
    await page?.close();
    page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${url}/${language}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.querySelector('.motion-site').dataset.motionReady === 'true');
    await page.waitForFunction(() => document.querySelector('.hero-start').getAnimations().every((animation) => animation.playState !== 'running'));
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
    await page.waitForFunction(() => {
      const section = document.querySelector('#about');
      const target = section.dataset.scrollStory === 'true' ? 0 : 95;
      return Math.abs(section.getBoundingClientRect().top - target) < 8;
    });
    await page.screenshot({ path: join(output, `about-${language}-${width}.png`), animations: 'disabled' });
    if (height >= 650) {
      assert.equal(await page.locator('#about').getAttribute('data-scroll-story'), 'true');
      await page.locator('#about .story-stops button').nth(1).click();
      await page.waitForFunction(() => document.querySelectorAll('#about .story-stops button')[1].getAttribute('aria-pressed') === 'true');
      await page.waitForFunction(() => Math.abs(document.querySelector('#about .story-viewport').getBoundingClientRect().top) < 2);
      await page.waitForFunction(() => parseFloat(document.querySelector('#about').style.getPropertyValue('--story-progress')) === .5);
      await page.screenshot({ path: join(output, `journey-second-${language}-${width}.png`), animations: 'disabled' });
      assert.equal(await page.locator('#about [data-story-panel][inert]').count(), 2, 'Only the current story panel is interactive');
    } else {
      assert.equal(await page.locator('#about').getAttribute('data-scroll-story'), 'false');
      assert.equal(await page.locator('#about [data-story-panel][inert]').count(), 0, 'Short viewports keep every scene readable');
    }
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
  await page.goto(`${url}/ar#about`, { waitUntil: 'networkidle' });
  for (const index of [0, 1, 2]) {
    await page.locator('#about .story-stops button').nth(index).click();
    await page.waitForFunction((index) => parseFloat(document.querySelector('#about').style.getPropertyValue('--story-progress')) === index / 2, index);
    const atom = page.locator('#about .journey-panel').nth(index).locator('.atom');
    assert.equal(await atom.locator('.atom-plane').count(), 3, 'Each story scene has three electron orbits');
    const electron = atom.locator('.atom-electron-path').first();
    const before = await electron.evaluate((element) => getComputedStyle(element).transform);
    await page.waitForFunction(({ index, before }) => getComputedStyle(document.querySelectorAll('#about .journey-panel')[index].querySelector('.atom-electron-path')).transform !== before, { index, before });
    await page.screenshot({ path: join(output, `atom-scene-${index + 1}-desktop.png`) });
  }
  await page.evaluate(() => {
    const section = document.querySelector('#about');
    const viewport = section.querySelector('.story-viewport');
    window.scrollTo({ top: scrollY + section.getBoundingClientRect().top + (section.offsetHeight - viewport.offsetHeight) * .25, behavior: 'instant' });
  });
  await page.waitForFunction(() => {
    const panels = document.querySelectorAll('#about [data-story-panel]');
    return [...panels].slice(0, 2).every((panel) => parseFloat(getComputedStyle(panel).opacity) > .2 && parseFloat(getComputedStyle(panel).opacity) < .8);
  });
  await page.screenshot({ path: join(output, 'journey-transition.png'), animations: 'disabled' });
  await page.goto(`${url}/ar#services`, { waitUntil: 'networkidle' });
  await page.locator('#services .story-stops button').nth(1).click();
  await page.waitForFunction(() => document.querySelectorAll('#services .story-stops button')[1].getAttribute('aria-pressed') === 'true');
  await page.waitForFunction(() => parseFloat(document.querySelector('#services').style.getPropertyValue('--story-progress')) === .5);
  await page.screenshot({ path: join(output, 'services-second-desktop.png'), animations: 'disabled' });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && scrollX === 0), 'Depth transitions do not create horizontal scrolling');
  assert.equal(await page.locator('#services .service-card[inert]').count(), 2);
  await page.locator('#services .story-stops button').nth(2).click();
  await page.waitForFunction(() => document.querySelectorAll('#services .story-stops button')[2].getAttribute('aria-pressed') === 'true');
  await page.locator('#services .service-card').nth(2).locator('.service-link').click();
  await page.waitForFunction(() => location.hash === '#contact');
  await page.locator('.particle-wordmark').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.particle-wordmark').dataset.particlesReady === 'true');
  const canvas = page.locator('.particle-wordmark canvas');
  await page.evaluate(() => new Promise((resolve) => {
    let frames = 0;
    function sample() { if (++frames >= 120) resolve(); else requestAnimationFrame(sample); }
    requestAnimationFrame(sample);
  }));
  await page.screenshot({ path: join(output, 'particle-wordmark-assembled.png'), animations: 'disabled' });
  const pixelsBefore = await canvas.evaluate((element) => element.toDataURL());
  const canvasBounds = await canvas.boundingBox();
  await page.mouse.move(canvasBounds.x + canvasBounds.width * .3, canvasBounds.y + canvasBounds.height * .5);
  await page.waitForFunction((before) => document.querySelector('.particle-wordmark canvas').toDataURL() !== before, pixelsBefore);
  await page.screenshot({ path: join(output, 'particle-wordmark.png') });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && scrollX === 0), 'The footer stays inside the viewport after the stacked scenes');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${url}/en#services`, { waitUntil: 'networkidle' });
  await page.locator('#services .story-stops button').nth(2).click();
  await page.waitForFunction(() => parseFloat(document.querySelector('#services').style.getPropertyValue('--story-progress')) === 1);
  const serviceAction = await page.locator('#services .service-card:not([inert]) .service-link').boundingBox();
  assert.ok(serviceAction.y >= 0 && serviceAction.y + serviceAction.height < 720, 'The mobile service action stays visible above fixed navigation');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'The mobile card stack stays within the viewport');
  await page.screenshot({ path: join(output, 'services-third-mobile.png'), animations: 'disabled' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${url}/ar`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('.hero-word > span').evaluate((element) => getComputedStyle(element).animationName), 'none');
  assert.equal(await page.locator('#about').getAttribute('data-scroll-story'), 'false');
  assert.equal(await page.locator('#services').getAttribute('data-scroll-story'), 'false');
  assert.equal(await page.locator('[data-story-panel][inert]').count(), 0);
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
  console.log('Presentation review passed: pinned story scenes, intermediate depth transitions, stacked services and working CTA, interactive particle wordmark, Arabic/English, desktop/mobile/landscape, reduced motion, dark theme, project navigation and browser back.');
} catch (error) {
  await page?.screenshot({ path: join(output, 'failure.png') }).catch(() => {});
  await writeFile(join(output, 'failure.json'), JSON.stringify({ message: error.message, results, errors }, null, 2));
  throw error;
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    server.kill('SIGTERM');
    await new Promise((resolve) => server.once('exit', resolve));
  }
}
