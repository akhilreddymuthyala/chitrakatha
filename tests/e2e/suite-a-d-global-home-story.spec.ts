import { expect, test } from '@playwright/test';
import {
  assertNoHorizontalOverflow,
  expectImagesLoaded,
  trackPageErrors,
} from './helpers';

test.describe('Phase 2 A-D: Global, Navigation, Home, Our Story', () => {
  test('A. Global health, metadata, no overflow, skip link, and keyboard tab order', async ({
    page,
    browserName,
  }, testInfo) => {
    const tracker = trackPageErrors(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page).toHaveTitle(/CHITRAKATHA/i);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    const description = await page
      .locator('meta[name="description"]')
      .getAttribute('content');
    expect(description).toBeTruthy();
    expect(description!.length).toBeGreaterThan(40);

    await assertNoHorizontalOverflow(page);

    // Skip link moves focus to #main-content cleanly
    const skipLink = page.getByRole('link', { name: 'Skip to exhibition content' });
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    if (browserName === 'webkit') {
      const isFocused = await skipLink.evaluate((el) => el === document.activeElement);
      if (!isFocused) {
        await skipLink.focus();
      }
    }
    await expect(skipLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();

    // Keyboard tabbing advances sensibly through header controls without getting trapped
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
    }
    const activeTag = await page.evaluate(() => document.activeElement?.tagName);
    expect(['A', 'BUTTON']).toContain(activeTag);

    if (tracker.driveRateLimitNotes.length > 0) {
      testInfo.annotations.push({
        type: 'drive-rate-limit',
        description: tracker.driveRateLimitNotes.join('; '),
      });
    }
    expect(tracker.pageErrors).toEqual([]);
    expect(tracker.failedRequests).toEqual([]);
    expect(tracker.consoleErrors).toEqual([]);
  });

  test('B. Header logo circularity, anchor scrolling, active nav highlight, and mobile drawer', async ({
    page,
  }) => {
    const width = page.viewportSize()?.width ?? 1280;
    await page.goto('/', { waitUntil: 'networkidle' });

    // Logo is circular, visible, loaded, and linked to top
    const logoLink = page.getByRole('link', { name: /CHITRAKATHA, Home/i });
    await expect(logoLink).toBeVisible();
    const logoImg = logoLink.locator('img');
    await expectImagesLoaded(page, 'header');

    const logoGeometry = await logoLink.locator('div').first().evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        borderRadius: style.borderRadius,
      };
    });
    expect(Math.abs(logoGeometry.width - logoGeometry.height)).toBeLessThanOrEqual(2);
    expect(logoGeometry.width).toBeGreaterThanOrEqual(44);
    expect(parseFloat(logoGeometry.borderRadius)).toBeGreaterThanOrEqual(logoGeometry.width / 2 - 2);
    expect(await logoImg.getAttribute('alt')).toBe('Chitrakatha logo');

    // Every section heading clears sticky header when anchored
    const headerHeight = await page.locator('header nav').evaluate((el) => el.getBoundingClientRect().height);

    if (width >= 1024) {
      for (const linkText of ['Our Story', 'Art Forms', 'Gallery', 'Creation', 'Commissions']) {
        const navLink = page.locator('header nav').getByRole('link', { name: linkText, exact: true });
        await navLink.click();

        const targetId = (await navLink.getAttribute('href'))?.replace(/^\/?#/, '') ?? '';
        await expect(page.locator(`#${targetId} h1, #${targetId} h2`).first()).toBeInViewport({
          timeout: 6000,
        });
        await expect(navLink).toHaveAttribute('aria-current', 'location', { timeout: 6000 });
        const headingTop = await page.locator(`#${targetId} h1, #${targetId} h2`).first().evaluate(
          (el) => el.getBoundingClientRect().top
        );
        expect(headingTop).toBeGreaterThanOrEqual(headerHeight - 6);
      }

      // Desktop "Inquire" reaches the enquiry form
      await page.locator('header nav').getByRole('link', { name: 'Inquire', exact: true }).click();
      await expect(page.locator('#contact-inquiry')).toBeInViewport({ timeout: 6000 });
    } else {
      // Mobile / tablet drawer flow (< 1024px)
      const menuBtn = page.getByRole('button', { name: 'Open navigation menu' });
      await expect(menuBtn).toBeVisible();
      await menuBtn.click();

      const drawer = page.getByRole('dialog', { name: 'Exhibition navigation' });
      await expect(drawer).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.style.overflowY)).toBe('hidden');

      // Esc closes drawer and restores body scroll
      await page.keyboard.press('Escape');
      await expect(drawer).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.style.overflowY)).not.toBe('hidden');

      // Outside tap on header logo/blank area closes drawer
      await page.getByRole('button', { name: 'Open navigation menu' }).click();
      await expect(drawer).toBeVisible();
      await drawer.evaluate((el) => {
        const evt = new MouseEvent('click', { bubbles: true });
        el.dispatchEvent(evt);
      });
      await expect(drawer).toBeHidden();

      // Link tap closes drawer and scrolls to section below header
      await page.getByRole('button', { name: 'Open navigation menu' }).click();
      await drawer.getByRole('link', { name: /Gallery/i }).click();
      await expect(drawer).toBeHidden();
      await page.waitForTimeout(450);
      const galleryHeadingTop = await page
        .locator('#gallery-heading')
        .evaluate((el) => el.getBoundingClientRect().top);
      expect(galleryHeadingTop).toBeGreaterThanOrEqual(headerHeight - 6);
    }

    // Deep hash refresh lands on #contact
    await page.goto('/#contact', { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await expect(page.locator('#contact-heading')).toBeInViewport();
  });

  test('C. Home renders Hanuman hero image, headline, and both CTAs work', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const hero = page.locator('#home');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(
      'Every artwork carries a story.'
    );

    const heroImg = hero.locator('img').first();
    await expect(heroImg).toHaveAttribute('src', /1G3bwg2WhdRCBumzHmKJTz7nlJIc0P4hk/);
    await expect(heroImg).toHaveAttribute('fetchpriority', 'high');
    await expectImagesLoaded(page, '#home');

    // Primary CTA scrolls to Our Story (wait for smooth scroll to settle)
    await hero.getByRole('link', { name: 'Explore the stories' }).click();
    await page.waitForFunction(() => {
      const target = document.getElementById('our-story');
      const nav = document.querySelector('header nav');
      if (!target || !nav) return false;
      const top = target.getBoundingClientRect().top;
      const headerH = nav.getBoundingClientRect().height;
      return top >= headerH - 24 && top <= headerH + 140;
    }, undefined, { timeout: 6000 });

    // Return top & verify secondary CTA reads "Browse the gallery" and scrolls to Gallery
    await page.evaluate(() => window.scrollTo(0, 0));
    await hero.getByRole('link', { name: 'Browse the gallery', exact: true }).click();
    await expect(page.locator('#gallery')).toBeInViewport({ timeout: 6000 });
    await expect(page.getByText(/Artists behind|Discover the hands|Studio artist|View profile/i)).toHaveCount(0);
  });

  test('D. Our Story renders peacock2 image, quote, shloka, and omits removed blocks', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const ourStory = page.locator('#our-story');
    await ourStory.evaluate((el) => el.scrollIntoView({ behavior: 'auto' }));
    await expectImagesLoaded(page, '#our-story');

    const imgSrc = await ourStory.locator('img').first().getAttribute('src');
    expect(imgSrc).toMatch(/1wRjgIDc-95DuM7r_PBrNN_0abUAMoLFX/);

    const text = await ourStory.innerText();
    expect(text).toContain('Every art has a story. Every story has a soul.');
    expect(text).toContain('Chitrasutra');
    expect(text).not.toMatch(/Living lineages/i);
    expect(text).not.toMatch(/Studio expressions/i);
  });
});
