import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SECTION_TARGETS = [
  'home',
  'our-story',
  'art-forms',
  'gallery',
  'creation',
  'commissions',
  'contact',
] as const;

const TEST_VIEWPORTS = [
  { width: 360, height: 740, touch: true },
  { width: 390, height: 844, touch: true },
  { width: 412, height: 915, touch: true },
  { width: 768, height: 1024, touch: true },
  { width: 1280, height: 800, touch: false },
  { width: 1920, height: 1080, touch: false },
] as const;

async function waitScrollSettled(page: import('@playwright/test').Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let lastY = window.scrollY;
        let sameCount = 0;
        const start = performance.now();
        const tick = () => {
          const curY = window.scrollY;
          const elapsed = performance.now() - start;
          if (Math.abs(curY - lastY) < 0.5) {
            sameCount += 1;
          } else {
            sameCount = 0;
            lastY = curY;
          }
          if ((elapsed >= 200 && sameCount >= 10) || elapsed > 3000) {
            resolve();
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      })
  );
  await page.waitForTimeout(450);
}

async function assertSectionLandedCleanly(
  page: import('@playwright/test').Page,
  expectedSectionId: string,
  anchorElId = expectedSectionId
) {
  const result = await page.evaluate(
    ({ secId, elId }) => {
      const header = document.querySelector('header');
      const sec = document.getElementById(secId);
      const target = document.getElementById(elId);
      if (!header || !sec || !target) return null;

      const headerRect = header.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const expectedGap = elId === 'contact-inquiry' ? 16 : 0;
      const offsetDiff = Math.abs(targetRect.top - headerRect.bottom - expectedGap);

      const probeY = Math.min(window.innerHeight - 2, Math.round(headerRect.bottom + 8));
      const probeEl = document.elementFromPoint(Math.round(window.innerWidth / 2), probeY);
      const probeSectionId = probeEl?.closest('section[id]')?.id ?? null;

      const heading = sec.querySelector('h1, h2, h3');
      const headingRect = heading?.getBoundingClientRect() ?? null;

      return {
        headerBottom: Math.round(headerRect.bottom * 10) / 10,
        targetTop: Math.round(targetRect.top * 10) / 10,
        offsetDiff: Math.round(offsetDiff * 10) / 10,
        probeSectionId,
        headingTop: headingRect ? Math.round(headingRect.top * 10) / 10 : null,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    },
    { secId: expectedSectionId, elId: anchorElId }
  );

  expect(result, `Missing target section #${expectedSectionId}`).not.toBeNull();
  expect(result!.scrollWidth).toBeLessThanOrEqual(result!.innerWidth);
  expect(
    result!.offsetDiff,
    `Section #${anchorElId} landed off by ${result!.offsetDiff}px (targetTop=${result!.targetTop}, headerBottom=${result!.headerBottom})`
  ).toBeLessThanOrEqual(2);
  expect(
    result!.probeSectionId,
    `Point below header belonged to #${result!.probeSectionId} instead of #${expectedSectionId}`
  ).toBe(expectedSectionId);
  if (result!.headingTop !== null && anchorElId === expectedSectionId) {
    expect(result!.headingTop).toBeGreaterThanOrEqual(result!.headerBottom - 1);
  }
}

test.describe('Section Navigation Landing & Layout Stability', () => {
  test('All viewports: nav links, drawer, logo, Inquire, hero CTAs, direct hash, refresh, Back/Forward, CLS, and screenshots', async ({
    page,
  }, testInfo) => {
    if (testInfo.project.name !== 'Desktop Chrome 1280') {
      test.skip();
    }
    test.setTimeout(300_000);

    const outDir = path.resolve(process.cwd(), 'qa-report', 'nav-landing');
    fs.mkdirSync(outDir, { recursive: true });

    await page.addInitScript(() => {
      (window as unknown as { __navCls: number }).__navCls = 0;
      if (typeof PerformanceObserver !== 'undefined') {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { value?: number; hadRecentInput?: boolean }
          >) {
            if (!entry.hadRecentInput) {
              (window as unknown as { __navCls: number }).__navCls += entry.value ?? 0;
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
      }
    });

    for (const vp of TEST_VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'networkidle' });

      const isDesktopNav = vp.width >= 1024;
      for (const secId of SECTION_TARGETS) {
        if (secId === 'home') {
          await page.locator('header nav a[aria-label*="Home"]').click();
        } else if (isDesktopNav) {
          if (secId === 'contact') {
            await page.locator('header nav a[href="#contact-inquiry"]').click();
          } else {
            await page.locator(`header nav a[href="#${secId}"]`).click();
          }
        } else {
          // Mobile / tablet drawer test: open drawer, verify scroll doesn't reset to top before scrolling to target
          const beforeScrollY = await page.evaluate(() => window.scrollY);
          await page.getByRole('button', { name: 'Open navigation menu' }).click();
          const drawer = page.getByRole('dialog', { name: 'Exhibition navigation' });
          await expect(drawer).toBeVisible();
          const lockedScrollY = await page.evaluate(() => window.scrollY);
          expect(Math.abs(lockedScrollY - beforeScrollY)).toBeLessThanOrEqual(1);

          await drawer.locator(`a[href="#${secId}"]`).click();
          await expect(drawer).toBeHidden();
        }

        await waitScrollSettled(page);
        const anchorElId = isDesktopNav && secId === 'contact' ? 'contact-inquiry' : secId;
        await assertSectionLandedCleanly(page, secId, anchorElId);

        if (isDesktopNav) {
          const activeSel =
            secId === 'contact'
              ? 'header nav a[href="#contact-inquiry"]'
              : `header nav a[href="#${secId}"]`;
          await expect(page.locator(activeSel)).toHaveAttribute('aria-current', 'location');
        }

        if (vp.width === 390 || vp.width === 1280) {
          await page.screenshot({
            path: path.join(outDir, `after-${secId}-${vp.width}px.png`),
          });
        }
      }

      // Verify Inquire CTA & Hero CTAs & Offerings Enquire button
      await page.locator('header nav a[aria-label*="Home"]').click();
      await waitScrollSettled(page);
      await page.locator('#home').getByRole('link', { name: 'Explore the stories' }).click();
      await waitScrollSettled(page);
      await assertSectionLandedCleanly(page, 'our-story');

      await page.locator('header nav a[aria-label*="Home"]').click();
      await waitScrollSettled(page);
      await page.locator('#home').getByRole('link', { name: 'Browse the gallery' }).click();
      await waitScrollSettled(page);
      await assertSectionLandedCleanly(page, 'gallery');

      // Offerings Enquire button -> lands cleanly on contact-inquiry
      await page.locator('#commissions article').first().getByRole('button', { name: 'Enquire' }).click();
      await waitScrollSettled(page);
      await assertSectionLandedCleanly(page, 'contact', 'contact-inquiry');

      // Gallery lifted view "Enquire about this artwork"
      await page.locator('header nav').evaluate((el) => el);
      await page.goto('/#gallery', { waitUntil: 'load' });
      await waitScrollSettled(page);
      await assertSectionLandedCleanly(page, 'gallery');
      const f0 = page.locator('#gallery button[data-frame="0"]');
      await f0.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog')).toBeVisible({ timeout: 5000 });
      await page.getByRole('dialog').getByRole('button', { name: 'Enquire about this artwork' }).click();
      await waitScrollSettled(page);
      await assertSectionLandedCleanly(page, 'contact', 'contact-inquiry');

      // Direct hash load + refresh + Back/Forward between two hashes
      await page.goto('/#creation', { waitUntil: 'networkidle' });
      await waitScrollSettled(page);
      await assertSectionLandedCleanly(page, 'creation');
      await page.reload({ waitUntil: 'networkidle' });
      await waitScrollSettled(page);
      await assertSectionLandedCleanly(page, 'creation');

      if (isDesktopNav) {
        await page.locator('header nav a[href="#art-forms"]').click();
        await waitScrollSettled(page);
        await assertSectionLandedCleanly(page, 'art-forms');
        await page.goBack();
        await waitScrollSettled(page);
        await assertSectionLandedCleanly(page, 'creation');
        await page.goForward();
        await waitScrollSettled(page);
        await assertSectionLandedCleanly(page, 'art-forms');
      }

      const cls = await page.evaluate(
        () => (window as unknown as { __navCls: number }).__navCls
      );
      expect(cls, `CLS exceeded 0.01 during navigation at ${vp.width}px: ${cls}`).toBeLessThanOrEqual(
        0.01
      );
    }
  });

  test('Slow 4G throttled direct hash load and nav clicks land within 2px', async ({
    page,
  }, testInfo) => {
    if (testInfo.project.name !== 'Desktop Chrome 1280') {
      test.skip();
    }
    test.setTimeout(90_000);

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 250,
      downloadThroughput: (450 * 1024) / 8,
      uploadThroughput: (200 * 1024) / 8,
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#gallery', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('load');
    await page.evaluate(() => document.fonts?.ready);
    await waitScrollSettled(page);
    await assertSectionLandedCleanly(page, 'gallery');

    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page.getByRole('dialog', { name: 'Exhibition navigation' }).locator('a[href="#contact"]').click();
    await waitScrollSettled(page);
    await assertSectionLandedCleanly(page, 'contact');
  });
});
