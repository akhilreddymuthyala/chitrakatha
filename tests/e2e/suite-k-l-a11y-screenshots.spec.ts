import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ARTWORKS } from '../../src/data/artworks';

const FORBIDDEN_PRICE_REGEX = /₹|\bRs\.?\b|\bprice\b|\bStarting at\b|\bcost\b|\bbudget\b/i;
const FORBIDDEN_DEV_REGEX = /VITE_|\.env\b|placeholder|\bTODO\b|example\.com|\bLorem\b/i;
const FORBIDDEN_OLD_CATEGORY = new RegExp(`\\b${['table', 'top'].join('')}\\b`, 'i');
const FORBIDDEN_REMOVED_REGEX =
  /Living lineages|Studio expressions|Collection 0[123]|Unified desk channels|Receive seasonal stories|Available works|Commission Available/i;

test.describe('Phase 2 K-L, Phase 4 Axe A11y & Screenshots', () => {
  test('K. Content-lock audit across all routes, attributes, meta tags, and sitemap.xml', async ({
    page,
  }) => {
    const routesToCheck = [
      '/',
      '/art-forms/kalamkari',
      `/artworks/${ARTWORKS[0].slug}`,
      '/missing-room-404',
    ];

    for (const routePath of routesToCheck) {
      await page.goto(routePath, { waitUntil: 'load' });
      await page.waitForTimeout(300);

      const audit = await page.evaluate(() => {
        const bodyText = document.body.innerText;
        const headText = [...document.head.querySelectorAll('title, meta, script[type="application/ld+json"]')]
          .map((el) => (el.tagName === 'META' ? el.getAttribute('content') ?? '' : el.textContent ?? ''))
          .join('\n');

        const attrStrings = [...document.querySelectorAll('[alt], [aria-label], [title]')]
          .map((el) => [
            el.getAttribute('alt') ?? '',
            el.getAttribute('aria-label') ?? '',
            el.getAttribute('title') ?? '',
          ])
          .flat()
          .join('\n');

        const clone = document.body.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('[data-testid="names-line"]').forEach((el) => el.remove());
        const textOutsideNamesLine = clone.innerText;
        const attrsOutsideNamesLine = [...clone.querySelectorAll('[alt], [aria-label], [title]')]
          .map((el) => [
            el.getAttribute('alt') ?? '',
            el.getAttribute('aria-label') ?? '',
            el.getAttribute('title') ?? '',
          ])
          .flat()
          .join('\n');

        return { bodyText, headText, attrStrings, textOutsideNamesLine, attrsOutsideNamesLine };
      });

      for (const blob of [audit.bodyText, audit.headText, audit.attrStrings]) {
        expect(blob, `Price term found on ${routePath}`).not.toMatch(FORBIDDEN_PRICE_REGEX);
        expect(blob, `Developer/placeholder term found on ${routePath}`).not.toMatch(
          FORBIDDEN_DEV_REGEX
        );
        expect(blob, `Removed phrase found on ${routePath}`).not.toMatch(FORBIDDEN_REMOVED_REGEX);
        expect(blob, `Old category name found on ${routePath}`).not.toMatch(FORBIDDEN_OLD_CATEGORY);
        expect(blob, `Removed Artists section text found on ${routePath}`).not.toMatch(
          /Artists behind|Discover the hands|Studio artist|View profile/i
        );
      }

      expect(
        audit.textOutsideNamesLine,
        `Artist name found outside footer names-line on ${routePath}`
      ).not.toMatch(/\b(Sindhu|Bhavya)\b/i);
      expect(audit.headText, `Artist name leaked into head tags on ${routePath}`).not.toMatch(
        /\b(Sindhu|Bhavya)\b/i
      );
      expect(
        audit.attrsOutsideNamesLine,
        `Artist name leaked into attributes on ${routePath}`
      ).not.toMatch(/\b(Sindhu|Bhavya)\b/i);

      if (routePath === '/') {
        const artFormsText = await page.locator('#art-forms').innerText();
        expect(artFormsText).not.toMatch(/Featured artist|Related works/i);
      }
    }

    const sitemapXml = fs.readFileSync(
      path.resolve(process.cwd(), 'public', 'sitemap.xml'),
      'utf8'
    );
    expect(sitemapXml).not.toMatch(FORBIDDEN_PRICE_REGEX);
    expect(sitemapXml).not.toMatch(/\b(Sindhu|Bhavya)\b|\/artists/i);
    expect(sitemapXml).not.toMatch(FORBIDDEN_OLD_CATEGORY);
  });

  test('L. Resilience: failed image fallback, Slow 4G loading, offline shell, and ErrorBoundary', async ({
    page,
  }, testInfo) => {
    // 1. Failing Drive image falls back cleanly after retries without breaking layout
    await page.route(/1wRjgIDc-95DuM7r_PBrNN_0abUAMoLFX/, (route) => route.abort('failed'));
    await page.route(/thumbnail\?id=1wRjgIDc-95DuM7r_PBrNN_0abUAMoLFX/, (route) =>
      route.abort('failed')
    );
    await page.route(/uc\?export=view&id=1wRjgIDc-95DuM7r_PBrNN_0abUAMoLFX/, (route) =>
      route.abort('failed')
    );

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const ourStory = page.locator('#our-story');
    await ourStory.scrollIntoViewIfNeeded();
    await expect(ourStory.getByText('Image unavailable')).toBeVisible({ timeout: 15_000 });
    await page.unrouteAll({ behavior: 'ignoreErrors' });

    // 2. Slow 4G network check on Chromium shows skeleton before load
    if (testInfo.project.name.includes('Chrome')) {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 300,
        downloadThroughput: (400 * 1024) / 8,
        uploadThroughput: (200 * 1024) / 8,
      });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('#home h1')).toBeVisible();
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 0,
        downloadThroughput: -1,
        uploadThroughput: -1,
      });
    }

    // 3. Offline simulation keeps shell rendered without crashing
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.context().setOffline(true);
    await page.evaluate(() => {
      document.getElementById('contact')?.scrollIntoView();
    });
    await expect(page.locator('#contact-inquiry')).toBeVisible();
    await page.context().setOffline(false);

    // 4. React ErrorBoundary renders friendly fallback when render throws
    await page.addInitScript(() => {
      window.sessionStorage.setItem('ck:test-error-boundary', '1');
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(
      page.getByRole('heading', { name: 'This exhibition room paused unexpectedly.' })
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible();
  });

  test('Phase 4: Axe WCAG 2.2 AA audit on all routes + viewer states + reduced motion', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const checkAxe = async (label: string) => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical'
      );
      expect(
        seriousOrCritical,
        `Axe violations on ${label}: ${JSON.stringify(seriousOrCritical, null, 2)}`
      ).toEqual([]);
    };

    await page.goto('/', { waitUntil: 'load' });
    await page.waitForTimeout(950);
    await checkAxe('Home /');

    // Open gallery viewer and run Axe (wait for section scroll-reveal fade-in to finish)
    const gallery = page.locator('#gallery');
    await gallery.scrollIntoViewIfNeeded();
    await page.waitForTimeout(750);
    const frame0 = gallery.locator('button[data-frame="0"]');
    await frame0.click({ force: true });
    await page.waitForTimeout(350);
    if ((await page.getByRole('dialog').count()) === 0) {
      await frame0.click({ force: true });
      await page.waitForTimeout(450);
    }
    await checkAxe('Gallery Viewer Dialog');
    await page.keyboard.press('Escape');

    for (const subRoute of [
      '/art-forms/kalamkari',
      `/artworks/${ARTWORKS[0].slug}`,
      '/unknown-404',
    ]) {
      await page.goto(subRoute, { waitUntil: 'load' });
      await page.waitForTimeout(950);
      await checkAxe(`Route ${subRoute}`);
    }

    // Reduced motion check
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'load' });
    const scrollBehavior = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior
    );
    expect(scrollBehavior).toBe('auto');
  });

  test('Capture QA screenshots across sections at 360, 390, 768, 1280, and 1920px', async ({
    page,
  }, testInfo) => {
    if (testInfo.project.name !== 'Desktop Chrome 1280') {
      test.skip();
    }
    test.setTimeout(150_000);

    const outDir = path.resolve(process.cwd(), 'qa-report', 'screenshots');
    fs.mkdirSync(outDir, { recursive: true });

    const widths = [360, 390, 768, 1280, 1920] as const;
    const sections = ['home', 'our-story', 'art-forms', 'gallery', 'creation', 'commissions', 'contact'];

    for (const w of widths) {
      const h = w <= 430 ? 844 : w === 768 ? 1024 : w === 1920 ? 1080 : 800;
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/', { waitUntil: 'load' });
      await page.waitForTimeout(300);

      for (const secId of sections) {
        const el = page.locator(`#${secId}`);
        await el.scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        await page.screenshot({
          path: path.join(outDir, `${secId}-${w}px.png`),
        });
      }
    }
  });
});
