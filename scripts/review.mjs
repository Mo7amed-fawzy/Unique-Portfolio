import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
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
const appUrl = process.env.REVIEW_URL || 'http://localhost:3100';
const output = resolve('output/preview');
await mkdir(output, { recursive: true });
const reviewData = await mkdtemp(join(tmpdir(), 'unique-browser-review-'));
const server = spawn(process.execPath, ['scripts/start.mjs'], {
  env: { ...process.env, DATA_DIR: reviewData },
  stdio: 'inherit',
});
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
      const results = await Promise.all([
        fetch(`${appUrl}/ar`),
        fetch(`${appUrl}/api/health`),
      ]);
      if (results.every((response) => response.ok)) return;
    } catch {}
    await setTimeout(250);
  }
  throw new Error(
    'The website or API did not start. Check that ports 3100 and 3001 are free.',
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
  await page
    .locator('.form-services')
    .getByRole('button', { name: 'Motion graphics', exact: true })
    .click();
  const form = page.locator('.contact-form');
  await form.locator('[name=name]').fill('UNIQUE Browser QA');
  await form.locator('[name=email]').fill('browser-test@example.com');
  await form.locator('[name=company]').fill('Isolated browser check');
  await form
    .locator('[name=message]')
    .fill('Automated local browser verification. This entry can be removed.');
  await page.route('**/api/enquiries', (route) =>
    route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }),
  );
  await form.getByRole('button', { name: 'Let’s start the story' }).click();
  await form.getByRole('alert').waitFor();
  assert.equal(
    await form.locator('[name=name]').inputValue(),
    'UNIQUE Browser QA',
  );
  await page.unroute('**/api/enquiries');
  await form.getByRole('button', { name: 'Let’s start the story' }).click();
  await page.locator('.contact-success').waitFor();
  assert.match(await page.locator('.reference').innerText(), /UNQ-/);
  await page.screenshot({ path: join(output, 'contact-success.png') });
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
    '\nBrowser review passed: camera motion, pointer parallax, pause/resume, reduced motion, 35 unique project links, search, Arabic, English, responsive layout, gallery filters, dialog, FAQ, navigation, and form recovery.',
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
  server.kill('SIGTERM');
  await new Promise((resolve) => server.once('exit', resolve));
  await rm(reviewData, { recursive: true, force: true });
}
