import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout } from 'node:timers/promises';
import assert from 'node:assert/strict';

const browserModule =
  process.env.PLAYWRIGHT_MODULE ||
  join(
    homedir(),
    '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs',
  );
if (!existsSync(browserModule))
  throw new Error(
    'Set PLAYWRIGHT_MODULE to your installed playwright-core/index.mjs path.',
  );
const { chromium } = await import(pathToFileURL(browserModule).href);
const reviewPort = process.env.REVIEW_PORT || '3117';
const appUrl = process.env.REVIEW_URL || `http://127.0.0.1:${reviewPort}`;
const output = resolve('output/preview');
await mkdir(output, { recursive: true });
const server = process.env.REVIEW_URL
  ? null
  : spawn(
      process.execPath,
      [
        resolve('node_modules/next/dist/bin/next'),
        'start',
        '--hostname',
        '127.0.0.1',
        '--port',
        reviewPort,
      ],
      { stdio: 'inherit' },
    );
let browser;
let page;

async function capture(page, filename) {
  await page.evaluate(async () => {
    for (const image of document.images) image.loading = 'eager';
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images, (image) => image.decode().catch(() => {})),
    );
  });
  await page.screenshot({
    path: join(output, filename),
    fullPage: true,
    animations: 'disabled',
  });
  const dimensions = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  assert.ok(
    dimensions.page <= dimensions.viewport + 1,
    `${filename}: no horizontal overflow (${dimensions.page}/${dimensions.viewport})`,
  );
}

async function waitForServer() {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(`${appUrl}/ar`)).ok) return;
    } catch {}
    await setTimeout(250);
  }
  throw new Error(
    `The website did not start. Check that port ${reviewPort} is free, or set REVIEW_URL to a running website.`,
  );
}

try {
  await waitForServer();
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--no-sandbox'],
  });
  page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${appUrl}/ar`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('html').getAttribute('lang'), 'ar');
  assert.match(await page.title(), /UNIQUE/);
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector('.camera-rig')).animationName ===
      'handheld-camera',
  );
  const cameraStart = await page
    .locator('.camera-rig')
    .evaluate((element) => getComputedStyle(element).transform);
  await page.waitForFunction(
    (before) =>
      getComputedStyle(document.querySelector('.camera-rig')).transform !==
      before,
    cameraStart,
  );
  await page
    .getByRole('button', { name: 'إيقاف حركة الموقع', exact: true })
    .click();
  assert.equal(
    await page.locator('.motion-site').getAttribute('data-motion'),
    'paused',
  );
  assert.equal(
    await page
      .locator('.camera-rig')
      .evaluate((element) => getComputedStyle(element).animationName),
    'none',
  );
  await page
    .getByRole('button', { name: 'تشغيل حركة الموقع', exact: true })
    .click();
  await page.waitForFunction(
    () => document.querySelector('.motion-site').dataset.motionReady === 'true',
  );
  const artworkBounds = await page.locator('.hero-art').boundingBox();
  await page.mouse.move(
    artworkBounds.x + artworkBounds.width * 0.8,
    artworkBounds.y + artworkBounds.height * 0.3,
  );
  await page.waitForFunction(() =>
    Boolean(
      document.querySelector('.hero-art').style.getPropertyValue('--camera-x'),
    ),
  );
  await page.mouse.move(0, 0);
  await capture(page, 'desktop-ar.png');
  assert.equal(await page.locator('.client-project').count(), 6);
  await page.getByRole('button', { name: 'اكتشف كل المشاريع' }).click();
  assert.equal(await page.locator('.client-project').count(), 35);
  const links = await page
    .locator('.client-project-link')
    .evaluateAll((elements) => elements.map((element) => element.href));
  assert.equal(new Set(links).size, 35);
  await page
    .getByRole('searchbox', { name: 'ابحث عن مشروع' })
    .fill('metadigital');
  await page.waitForFunction(
    () => document.querySelectorAll('.client-project').length === 1,
  );
  await page
    .getByRole('searchbox', { name: 'ابحث عن مشروع' })
    .fill('unmatched-project-name');
  await page.locator('.portfolio-empty').waitFor();
  await page.getByRole('searchbox', { name: 'ابحث عن مشروع' }).fill('');
  await page.waitForFunction(
    () => document.querySelectorAll('.client-project').length === 35,
  );
  await page.getByRole('button', { name: 'عرض مشاريع أقل' }).click();
  assert.equal(await page.locator('.work-card').count(), 4);
  await page
    .locator('.work-filters')
    .getByRole('button', { name: 'سوشيال ميديا', exact: true })
    .click();
  assert.equal(await page.locator('.work-card').count(), 1);
  await page.locator('.work-card-button').click();
  await page.locator('dialog[open]').waitFor();
  assert.match(await page.locator('#project-title').innerText(), /عالمنا/);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog[open]').count(), 0);
  await page
    .locator('.work-filters')
    .getByRole('button', { name: 'الكل', exact: true })
    .click();
  await page.locator('.faq-list summary').first().click();
  assert.equal(
    await page.locator('.faq-list details').first().getAttribute('open'),
    '',
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForFunction(() => document.querySelector('.header').getBoundingClientRect().y >= -1);
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await page.waitForURL('**/en');
  assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture(page, 'desktop-en.png');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${appUrl}/ar`, { waitUntil: 'networkidle' });
  await capture(page, 'mobile-ar.png');
  await page.getByRole('button', { name: 'فتح القائمة' }).click();
  assert.equal(await page.locator('#mobile-nav').isVisible(), true);
  await page
    .locator('#mobile-nav')
    .getByRole('link', { name: 'خدماتنا' })
    .click();
  assert.equal(await page.locator('#mobile-nav').count(), 0);
  await page.goto(`${appUrl}/en`, { waitUntil: 'networkidle' });
  await capture(page, 'mobile-en.png');
  const apiRequests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) apiRequests.push(request.url());
  });
  for (const language of ['en', 'ar']) {
    await page.goto(`${appUrl}/${language}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      window.whatsappCalls = [];
      window.open = (...args) => {
        window.whatsappCalls.push(args);
        return null;
      };
    });
    const form = page.locator('.contact-form');
    await form.getByRole('button', { name: language === 'ar' ? 'كمّل على واتساب' : 'Continue on WhatsApp', exact: true }).click();
    assert.equal(await page.evaluate(() => window.whatsappCalls.length), 0);
    await form.locator('[name=name]').fill('UNIQUE Browser QA');
    await form.locator('[name=email]').fill('browser-test@example.com');
    await form.locator('[name=company]').fill('Brand & Studio + فريق');
    const message = 'فكرة مشروع & details + design?\nA second line with # and 100%.';
    await form.locator('[name=message]').fill(message);
    await form.locator('.form-services').getByRole('button', { name: language === 'ar' ? 'موشن جرافيك' : 'Motion graphics', exact: true }).click();
    await form.locator('[type=submit]').click();
    const calls = await page.evaluate(() => window.whatsappCalls);
    assert.equal(calls.length, 1);
    const [url, target, features] = calls[0];
    const whatsapp = new URL(url);
    assert.equal(whatsapp.origin, 'https://wa.me');
    assert.equal(whatsapp.pathname, '/201040602075');
    const text = whatsapp.searchParams.get('text');
    for (const value of ['UNIQUE Browser QA', 'browser-test@example.com', 'Brand & Studio + فريق', message, language === 'ar' ? 'موشن جرافيك' : 'Motion graphics']) assert.ok(text.includes(value));
    assert.equal(target, '_blank');
    assert.equal(features, 'noopener,noreferrer');
    await form.getByRole('status').waitFor();
    assert.equal(await form.locator('.whatsapp-ready a').getAttribute('href'), url);
    assert.equal(await form.locator('[name=message]').inputValue(), message);
    await form.locator('[name=company]').fill('');
    assert.equal(await form.locator('.whatsapp-ready').count(), 0);
    await form.locator('[type=submit]').click();
    const retry = new URL(await form.locator('.whatsapp-ready a').getAttribute('href'));
    assert.ok(!retry.searchParams.get('text').includes('Brand & Studio'));
    await page.screenshot({ path: join(output, `contact-whatsapp-${language}.png`), fullPage: true, animations: 'disabled' });
  }
  assert.deepEqual(apiRequests, []);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => {
    window.navigationIndicator = document.querySelector('.desktop-nav .nav-indicator');
  });
  const sectionIds = ['home', 'about', 'services', 'work', 'brand-lab', 'process', 'faq', 'contact'];
  for (const id of [...sectionIds, ...sectionIds.toReversed()]) {
    await page.evaluate((sectionId) => {
      document.getElementById(sectionId).scrollIntoView({ behavior: 'instant' });
    }, id);
    const activeId = id === 'brand-lab' ? 'work' : id;
    const expected = ['home', 'about', 'services', 'work'].includes(activeId)
      ? `#${activeId}`
      : null;
    await page.waitForFunction((href) => {
      const active = document.querySelector('.desktop-nav [aria-current="location"]');
      return (active?.getAttribute('href') ?? null) === href;
    }, expected);
    assert.equal(await page.locator('.desktop-nav [aria-current="location"]').count(), expected ? 1 : 0);
    if (expected) {
      assert.equal(await page.locator('.desktop-nav .nav-indicator').getAttribute('data-visible'), 'true');
      if (id === 'about') {
        assert.ok(await page.locator('.desktop-nav .nav-indicator').evaluate((element) => element.getAnimations().some((animation) => animation.transitionProperty === 'transform')));
        assert.equal(await page.locator('.desktop-nav .nav-indicator').evaluate((element) => getComputedStyle(element).opacity), '1');
      }
      await page.waitForFunction(() => {
        const indicator = document.querySelector('.desktop-nav .nav-indicator').getBoundingClientRect();
        const label = document.querySelector('.desktop-nav [aria-current="location"] > span').getBoundingClientRect();
        return Math.abs(indicator.left + indicator.width / 2 - label.left - label.width / 2) < 1;
      });
    }
    assert.ok(await page.evaluate(() => window.navigationIndicator === document.querySelector('.desktop-nav .nav-indicator')));
  }
  await page.goto(`${appUrl}/en#services`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelector('.desktop-nav [aria-current="location"]')?.getAttribute('href') === '#services');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: 'Open menu', exact: true }).click();
  for (const id of ['about', 'work', 'services', 'contact']) {
    await page.evaluate((sectionId) => document.getElementById(sectionId).scrollIntoView({ behavior: 'instant' }), id);
    await page.waitForFunction((href) => document.querySelector('.mobile-nav [aria-current="location"]')?.getAttribute('href') === href, `#${id}`);
    assert.equal(await page.locator('.mobile-nav [aria-current="location"]').count(), 1);
  }
  await page.locator('.mobile-nav [href="#work"]').click();
  await page.waitForFunction(() => document.querySelector('.desktop-nav [aria-current="location"]')?.getAttribute('href') === '#work');
  assert.equal(await page.locator('#mobile-nav').count(), 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${appUrl}/ar`, { waitUntil: 'networkidle' });
  assert.equal(
    await page.locator('.motion-site').getAttribute('data-motion'),
    'paused',
  );
  assert.equal(
    await page
      .locator('.camera-rig')
      .evaluate((element) => getComputedStyle(element).animationName),
    'none',
  );
  assert.equal(
    await page
      .locator('.hero-copy')
      .evaluate((element) => getComputedStyle(element).opacity),
    '1',
  );
  await capture(page, 'mobile-reduced-motion.png');
  assert.deepEqual(errors, [], 'No browser errors');
  console.log(
    '\nBrowser review passed: camera motion, pointer parallax, pause/resume, reduced motion, 35 unique project links, search, Arabic, English, responsive layout, gallery filters, dialog, FAQ, navigation, WhatsApp validation, recipient, encoded message, retry link, retained input, no API requests, a persistent animated section indicator, desktop/mobile active states, bidirectional scroll, direct section links, and menu navigation.',
  );
  console.log(`Screenshots: ${output}`);
  await writeFile(
    join(output, 'review-result.json'),
    JSON.stringify(
      {
        status: 'passed',
        checkedAt: new Date().toISOString(),
        consoleErrors: errors,
      },
      null,
      2,
    ),
  );
} catch (error) {
  await page
    ?.screenshot({ path: join(output, 'review-failure.png') })
    .catch(() => {});
  await writeFile(
    join(output, 'review-result.json'),
    JSON.stringify(
      {
        status: 'failed',
        checkedAt: new Date().toISOString(),
        message: error.message,
      },
      null,
      2,
    ),
  );
  throw error;
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    server.kill('SIGTERM');
    await new Promise((resolve) => server.once('exit', resolve));
  }
}
