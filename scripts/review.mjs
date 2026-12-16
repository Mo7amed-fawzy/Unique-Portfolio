import { spawn } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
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
const brands = JSON.parse(await readFile('content/projects.json', 'utf8'));
const digital = JSON.parse(await readFile('content/digital-projects.json', 'utf8'));
const projects = [...brands, ...digital];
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
  if (process.env.REVIEW_SCOPE !== 'profiles') {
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
  assert.equal(await page.locator('.client-project').count(), 36);
  assert.equal(await page.locator('.client-project-preview').count(), 13);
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
    () => document.querySelectorAll('.client-project').length === 36,
  );
  await page.getByRole('button', { name: 'عرض مشاريع أقل' }).click();
  assert.equal(await page.locator('.work-card').count(), 8);
  await page.getByRole('button', { name: 'اكتشف كل الشعارات' }).click();
  assert.equal(await page.locator('.work-card').count(), 28);
  await page
    .locator('.work-filters')
    .getByRole('button', { name: 'عيادات وصيدليات', exact: true })
    .click();
  assert.equal(await page.locator('.work-card').count(), brands.filter((project) => project.sector === 'healthcare').length);
  await page.locator('.work-card-button').first().click();
  await page.waitForURL('**/ar/projects/dnola');
  assert.match(await page.locator('h1').innerText(), /دنولا/);
  assert.equal(await page.locator('.profile-figure').count(), 4);
  await page.locator('.profile-header').getByRole('link', { name: 'العودة للأعمال' }).click();
  await page.waitForURL('**/ar#brand-lab');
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
  } else {
    await page.goto(`${appUrl}/en`, { waitUntil: 'networkidle' });
    await page.locator('#work').getByRole('button', { name: 'Websites', exact: true }).click();
    assert.equal(await page.locator('.client-project-preview').count(), 1);
    assert.ok(await page.locator('.client-project-preview').innerText().then((text) => text.includes('Archaz')));
  }
  for (const project of projects) {
    for (const image of project.gallery) {
      assert.ok(existsSync(resolve(`public${image.src}`)), `Asset exists: ${image.src}`);
      assert.ok(image.width > 0 && image.height > 0, `Image dimensions: ${image.src}`);
    }
    const response = await page.request.get(`${appUrl}/ar/projects/${project.id}`);
    assert.equal(response.status(), 200, `Profile route: ${project.id}`);
    const html = await response.text();
    assert.ok(html.includes(project.title.ar), `Profile title: ${project.id}`);
  }
  assert.equal((await page.request.get(`${appUrl}/ar/projects/missing-project`)).status(), 404);
  for (const [language, id, width, height] of [
    ['ar', 'client-01', 1440, 1000], ['en', 'hersh', 1440, 1000],
    ['ar', 'cera', 375, 812], ['en', 'archaz', 375, 812],
    ['ar', 'client-03', 812, 375],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(`${appUrl}/${language}/projects/${id}`, { waitUntil: 'networkidle' });
    const project = projects.find((project) => project.id === id);
    assert.equal(await page.locator('.profile-figure').count(), project.gallery.length);
    assert.notEqual(await page.locator('.profile-header .brand').evaluate((element) => getComputedStyle(element).filter), 'none');
    await capture(page, `profile-${id}-${language}-${width}.png`);
    const broken = await page.locator('.profile-gallery img').evaluateAll((images) => images.filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.src));
    assert.deepEqual(broken, [], `All gallery images load: ${id}`);
    const languageLink = page.locator('.profile-language');
    assert.equal(await languageLink.getAttribute('href'), `/${language === 'ar' ? 'en' : 'ar'}/projects/${id}`);
    await page.getByRole('button', { name: language === 'ar' ? 'الثيم الداكن' : 'Dark theme', exact: true }).click();
    await capture(page, `profile-${id}-${language}-${width}-theme.png`);
  }
  assert.deepEqual(errors, [], 'No browser errors');
  console.log(
    process.env.REVIEW_SCOPE === 'profiles'
      ? '\nProfile review passed: 41 profile routes, 149 local images, website filter, Arabic/English, responsive galleries, light/dark themes, visible brand logo, language links, and missing-project 404.'
      : '\nBrowser review passed: motion, reduced motion, 35 preserved external links, 13 digital galleries, 28 logo projects, 41 project profiles, 149 local images, search, industry filters, Arabic, English, responsive layouts, profile language links, light/dark themes, missing-project 404, FAQ, navigation, and WhatsApp form.',
  );
  console.log(`Screenshots: ${output}`);
  await writeFile(
    join(output, 'review-result.json'),
    JSON.stringify(
      {
        status: 'passed',
        scope: process.env.REVIEW_SCOPE === 'profiles' ? 'profiles' : 'full',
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
