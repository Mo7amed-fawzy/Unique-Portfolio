import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const browserModule = process.env.PLAYWRIGHT_MODULE || join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs');
const { chromium } = await import(pathToFileURL(browserModule).href);
const port = process.env.REVIEW_PORT || '3118';
const appUrl = process.env.REVIEW_URL || `http://127.0.0.1:${port}`;
const output = resolve('output/preview/navigation');
await mkdir(output, { recursive: true });
const server = process.env.REVIEW_URL ? null : spawn(process.execPath, [resolve('node_modules/next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', port], { stdio: 'inherit' });
let browser;
let page;
const errors = [];
const results = [];

async function recordNavigation() {
  await page.evaluate(() => {
    window.navigationFrames = [];
    const deadline = performance.now() + 1600;
    function sample() {
      window.navigationFrames.push({
        y: window.scrollY,
        profile: Boolean(document.querySelector('.project-profile')),
        transitionWidth: parseFloat(getComputedStyle(document.documentElement, '::view-transition').width),
        animations: document.getAnimations().map((animation) => ({ name: animation.animationName, pseudo: animation.effect?.pseudoElement, duration: animation.effect?.getTiming().duration })),
      });
      if (performance.now() < deadline) requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
}

async function openProject(language, selector, expectedId, animate) {
  const link = page.locator(selector).first();
  await link.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running' || animation.effect?.getTiming().iterations === Infinity));
  const originalY = await page.evaluate(() => window.scrollY);
  assert.ok(originalY > 300, 'Open the project from a scrolled page');
  await recordNavigation();
  await link.click();
  await page.waitForURL(`**/${language}/projects/${expectedId}`);
  if (animate && language === 'ar' && selector === '.client-project-preview') {
    await page.waitForFunction(() => document.getAnimations().some((animation) => animation.animationName === 'project-card-expand'));
    await page.evaluate(() => {
      for (const animation of document.getAnimations()) {
        if (!['project-card-expand', 'project-card-reveal', 'project-page-enter', 'project-scene-dive'].includes(animation.animationName)) continue;
        animation.pause();
        animation.currentTime = 280;
      }
    });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.screenshot({ path: join(output, `card-dive-${language}-${await page.evaluate(() => innerWidth)}.png`) });
    await page.evaluate(() => {
      for (const animation of document.getAnimations()) if (['project-card-expand', 'project-card-reveal', 'project-page-enter', 'project-scene-dive'].includes(animation.animationName)) animation.play();
    });
  }
  await page.waitForFunction(() => document.querySelector('.profile-heading h1')?.getBoundingClientRect().top < window.innerHeight);
  await page.waitForFunction(() => window.navigationFrames.some((frame) => frame.profile));
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'));
  const frames = await page.evaluate(() => window.navigationFrames);
  const profileFrames = frames.filter((frame) => frame.profile);
  assert.ok(profileFrames.length > 0);
  assert.ok(profileFrames.every((frame) => frame.y <= 1), 'Project opens at its beginning without a smooth scroll through the page');
  const animations = frames.flatMap((frame) => frame.animations);
  if (animate) {
    assert.ok(animations.some((animation) => animation.name === 'project-page-enter'), 'The page entry animation runs');
    assert.ok(animations.some((animation) => animation.name === 'project-card-expand'), 'The selected card expands to fill the viewport');
    assert.ok(animations.some((animation) => animation.pseudo?.includes(`project-entry-${expectedId}`)), 'The selected card participates in the transition');
    assert.ok(frames.filter((frame) => frame.animations.some((animation) => animation.name === 'project-card-expand')).every((frame) => frame.transitionWidth >= page.viewportSize().width), 'The transition keeps a visible viewport-sized surface');
  } else {
    assert.ok(animations.every((animation) => animation.duration === 0 || !animation.pseudo), 'Reduced motion disables view transition movement');
  }
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  await page.screenshot({ path: join(output, `profile-${language}-${expectedId}-${animate ? 'animated' : 'reduced'}.png`), fullPage: false });
  await page.goBack();
  await page.waitForURL(`**/${language}`);
  await page.waitForFunction((y) => Math.abs(window.scrollY - y) < 3, originalY);
  results.push({ language, project: expectedId, animated: animate, originalY, restoredY: await page.evaluate(() => window.scrollY), profileScrollFrames: profileFrames.map((frame) => frame.y) });
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    try { if ((await fetch(`${appUrl}/ar`)).ok) { ready = true; break; } } catch {}
    await setTimeout(250);
  }
  assert.ok(ready, 'Review server starts');
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (error) => errors.push(error.message));
  for (const [language, width, height] of [['ar', 1440, 1000], ['en', 1440, 1000], ['ar', 375, 812]]) {
    await page.setViewportSize({ width, height });
    await page.goto(`${appUrl}/${language}`, { waitUntil: 'networkidle' });
    const ink = page.locator('.header .brand-symbol-ink-main');
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.header .brand-symbol-ink-main')).animationName === 'brand-symbol-draw-main');
    const logoOffsets = [];
    for (const time of [0, 3200, 7400]) {
      logoOffsets.push(await ink.evaluate((element, time) => {
        const animation = element.getAnimations()[0];
        animation.pause();
        animation.currentTime = time;
        return getComputedStyle(element).strokeDashoffset;
      }, time));
    }
    assert.equal(new Set(logoOffsets).size, 3, 'The brand mark draws, holds, and erases');
    await page.locator('.header .brand-symbol-ink').evaluateAll((elements) => {
      for (const element of elements) {
        const animation = element.getAnimations()[0];
        animation.pause();
        animation.currentTime = 3200;
      }
    });
    await page.locator('.header .brand').screenshot({ path: join(output, `brand-drawn-${language}-${width}.png`) });
    await page.getByRole('button', { name: language === 'ar' ? 'إيقاف حركة الموقع' : 'Pause site animations', exact: true }).click();
    assert.equal(await ink.evaluate((element) => getComputedStyle(element).animationName), 'none');
    assert.equal(await ink.evaluate((element) => getComputedStyle(element).strokeDashoffset), '0px');
    await openProject(language, '.client-project-preview', 'client-01', true);
    await openProject(language, '.client-logo-link', 'dnola', true);
    assert.equal(await page.locator('#clients .client-logo-link').count(), 41);
    const clientProfiles = await page.locator('#clients .client-logo-link').evaluateAll((links) => links.map((link) => link.href));
    assert.equal(new Set(clientProfiles).size, 41);
    await page.locator('#clients img').evaluateAll(async (images) => {
      for (const image of images) image.loading = 'eager';
      await Promise.all(images.map((image) => image.decode()));
    });
    await page.locator('#clients').screenshot({ path: join(output, `clients-${language}-${width}-light.png`), animations: 'disabled' });
    if (language === 'ar' && width === 1440) {
      await page.getByRole('button', { name: 'الثيم الداكن', exact: true }).click();
      await page.locator('#clients').screenshot({ path: join(output, 'clients-ar-1440-dark.png'), animations: 'disabled' });
      await page.getByRole('button', { name: 'الثيم الداكن', exact: true }).click();
    }
    await page.locator('#work .portfolio-more').click();
    assert.equal(await page.locator('#work .client-projects').count(), 1);
    assert.equal(await page.locator('#work .client-projects > .client-project').count(), 36);
    assert.equal(await page.locator('#work .client-project-preview').count(), 13);
    assert.equal(await page.locator('#work .client-project-placeholder').count(), 23);
    assert.equal(await page.locator('.portfolio-directory').count(), 0);
    const externalLinks = await page.locator('#work .client-project-link').evaluateAll((links) => links.map((link) => link.href));
    assert.equal(new Set(externalLinks).size, 35);
    if (width === 1440 && language === 'ar') {
      await page.locator('#work .client-projects img').evaluateAll((images) => { for (const image of images) image.loading = 'eager'; });
      await page.locator('#work').screenshot({ path: join(output, 'unified-project-grid.png'), animations: 'disabled' });
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${appUrl}/ar`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('.header .brand-symbol-ink-main').evaluate((element) => getComputedStyle(element).animationName), 'none');
  await openProject('ar', '.client-project-preview', 'client-01', false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => { document.startViewTransition = undefined; });
  await page.goto(`${appUrl}/en`, { waitUntil: 'networkidle' });
  await page.locator('.client-project-preview').first().click();
  await page.waitForURL('**/en/projects/client-01');
  await page.waitForFunction(() => window.scrollY === 0);
  assert.ok(await page.locator('.profile-heading h1').isVisible());
  assert.deepEqual(errors, [], 'No browser errors');
  await writeFile(join(output, 'result.json'), JSON.stringify({ status: 'passed', results, errors }, null, 2));
  console.log('Navigation review passed: 41 unique client logos and profile links, all logos decode, Arabic/English, desktop/mobile, light/dark clients section, page and shared cover animations, no smooth scroll on entry, browser back scroll restoration, one project grid, original covers for 23 projects, 35 preserved links, reduced motion, and unsupported-browser fallback.');
} catch (error) {
  await page?.screenshot({ path: join(output, 'failure.png') }).catch(() => {});
  const animationsSeen = await page?.evaluate(() => [...new Set((window.navigationFrames ?? []).flatMap((frame) => frame.animations.map((animation) => `${animation.name} ${animation.pseudo}`)))]).catch(() => []);
  await writeFile(join(output, 'result.json'), JSON.stringify({ status: 'failed', message: error.message, results, errors, animationsSeen }, null, 2));
  throw error;
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    server.kill('SIGTERM');
    await new Promise((resolve) => server.once('exit', resolve));
  }
}
