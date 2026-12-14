import { expect, test } from '@playwright/test';
import { ART_FORMS } from '../../src/data/artForms';
import { ARTWORKS } from '../../src/data/artworks';
import { CATEGORY_LABELS } from '../../src/data/types';
import { assertNoHorizontalOverflow, expectImagesLoaded } from './helpers';

test.describe('Phase 2 E-H: Art Forms, Gallery, Creation, Commissions', () => {
  test('E. Art Forms has 7 strips, keyboard & click switching, no card grid below, mobile snap', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const sec = page.locator('#art-forms');
    await sec.scrollIntoViewIfNeeded();

    const text = await sec.innerText();
    expect(text).not.toMatch(/Collection 0[123]/i);
    expect(sec.getByRole('button', { name: 'Discover' })).toHaveCount(0);
    expect(sec.getByRole('link', { name: 'Full essay' })).toHaveCount(0);

    const tabs = sec.getByRole('tab');
    await expect(tabs).toHaveCount(7);

    // Click each strip and confirm spotlight details + loaded image
    for (let i = 0; i < ART_FORMS.length; i++) {
      const af = ART_FORMS[i];
      await tabs.nth(i).click();
      await page.waitForTimeout(260);
      const panel = sec.getByRole('tabpanel');
      await expect(panel.getByRole('heading', { level: 3 })).toHaveText(af.title);
      await expect(panel).toContainText(af.materials[0]);
      await expect(panel).toContainText(af.techniques[0]);
      await expectImagesLoaded(page, '#art-forms [role="tabpanel"]');
    }

    // Keyboard ArrowLeft/Right navigation
    await tabs.nth(0).focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(1)).toBeFocused();
    await page.keyboard.press('End');
    await expect(tabs.nth(6)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');

    // Mobile scroll-snap row overflows cleanly inside the strip container, without overflowing the page
    const width = page.viewportSize()?.width ?? 1280;
    if (width <= 430) {
      const stripMetrics = await sec.getByRole('tablist').evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
          snapType: style.scrollSnapType,
        };
      });
      expect(stripMetrics.snapType).toContain('x');
      expect(stripMetrics.scrollWidth).toBeGreaterThanOrEqual(stripMetrics.clientWidth);
    }
    await assertNoHorizontalOverflow(page);
  });

  test('F. Gallery filters, viewer interactions, no artist/price credits, and Enquire flow', async ({
    page,
  }, testInfo) => {
    const totalCount = ARTWORKS.length;
    const studioCount = ARTWORKS.filter((a) => a.category === 'studio').length;
    const wallCount = ARTWORKS.filter((a) => a.category === 'wall-painting').length;
    const width = page.viewportSize()?.width ?? 1280;
    const isMobileView = width < 768;
    const hasTouch = Boolean(testInfo.project.use.hasTouch);

    await page.goto('/', { waitUntil: 'networkidle' });
    const gallery = page.locator('#gallery');
    await gallery.scrollIntoViewIfNeeded();
    await expectImagesLoaded(page, '#gallery');

    // Exactly 3 filter chips + 1 Art form dropdown (no Artist dropdown)
    await expect(gallery.getByRole('button', { name: 'All', exact: true })).toBeVisible();
    await expect(
      gallery.getByRole('button', { name: CATEGORY_LABELS.studio.plural, exact: true })
    ).toBeVisible();
    await expect(
      gallery.getByRole('button', { name: CATEGORY_LABELS['wall-painting'].plural, exact: true })
    ).toBeVisible();
    expect(await gallery.locator('select').count()).toBe(1);

    await expect(gallery).toContainText(`Showing ${totalCount} works`);

    await gallery.getByRole('button', { name: CATEGORY_LABELS.studio.plural, exact: true }).click();
    await expect(gallery).toContainText(`Showing ${studioCount} works`);

    await gallery
      .getByRole('button', { name: CATEGORY_LABELS['wall-painting'].plural, exact: true })
      .click();
    await expect(gallery).toContainText(`Showing ${wallCount} works`);

    // Empty combination state when Wall Paintings + Canvas Painting selected
    await gallery.locator('select').selectOption('canvas-painting');
    await expect(
      gallery.getByText('No artworks match this combination of filters.')
    ).toBeVisible();
    await gallery.getByRole('button', { name: 'Show all artworks' }).click();
    await expect(gallery).toContainText(`Showing ${totalCount} works`);

    // Hover lighting check on desktop non-touch mice, tap/click opens viewer (scroll static container; force:true handles pendulum sway)
    const firstFrame = gallery.locator('button[data-frame="0"]');
    await gallery.locator('[data-rail]').first().scrollIntoViewIfNeeded();
    if (!isMobileView && !hasTouch) {
      await firstFrame.hover({ force: true });
      await expect(firstFrame).toHaveAttribute('data-lit', 'true');
    }
    await firstFrame.click({ force: true });
    await page.waitForTimeout(250);
    if ((await page.getByRole('dialog').count()) === 0) {
      await firstFrame.click({ force: true });
      await page.waitForTimeout(450);
    }

    const viewer = page.getByRole('dialog');
    await expect(viewer).toBeVisible();
    await expect(viewer).toContainText(ARTWORKS[0].title);
    await expect(viewer).toContainText(`01 of ${String(totalCount).padStart(2, '0')}`);

    // No artist attribution or prices in viewer
    const viewerText = await viewer.innerText();
    expect(viewerText).not.toMatch(/Sindhu|Bhavya|₹|Rs\.|\bprice\b|Starting at/i);

    // Front view / Gallery label toggle
    const labelTab = viewer.getByRole('button', { name: 'Gallery label' });
    await labelTab.click();
    await expect(labelTab).toHaveAttribute('aria-pressed', 'true');
    await viewer.getByRole('button', { name: 'Front view' }).click();

    if (isMobileView) {
      // Sticky MobileActionBar is hidden while sheet is open
      await expect(
        page.getByRole('region', { name: 'Quick studio actions' })
      ).toHaveCount(0);

      // Next artwork button advances counter
      const nextBtn = viewer.getByRole('button', { name: 'Next artwork' });
      await nextBtn.click();
      await expect(viewer).toContainText(`02 of ${String(totalCount).padStart(2, '0')}`);

      // Double-tap zoom toggles scale transform
      const stageImgWrap = viewer.locator('[data-mobile-stage="true"]');
      const box = await stageImgWrap.boundingBox();
      if (box) {
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(80);
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(150);
        const transformAfterZoom = await stageImgWrap.evaluate((el) => el.style.transform);
        expect(transformAfterZoom).toContain('scale(');

        // Reset zoom via double-tap before testing horizontal swipe prev -> 01
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(80);
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(150);

        const supportsTouchCtor = await page.evaluate(() => {
          try {
            new Touch({ identifier: 0, target: document.body, clientX: 0, clientY: 0 });
            return true;
          } catch {
            return false;
          }
        });
        if (supportsTouchCtor) {
          await stageImgWrap.evaluate((el) => {
            const rect = el.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const tStart = new Touch({ identifier: 1, target: el, clientX: cx - 80, clientY: cy });
            const tMove = new Touch({ identifier: 1, target: el, clientX: cx + 10, clientY: cy });
            const tEnd = new Touch({ identifier: 1, target: el, clientX: cx + 95, clientY: cy });
            el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [tStart], targetTouches: [tStart], changedTouches: [tStart] }));
            el.dispatchEvent(new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [tMove], targetTouches: [tMove], changedTouches: [tMove] }));
            el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], targetTouches: [], changedTouches: [tEnd] }));
          });
          await expect(viewer).toContainText(`01 of ${String(totalCount).padStart(2, '0')}`);
        } else {
          await viewer.getByRole('button', { name: 'Previous artwork' }).click();
          await expect(viewer).toContainText(`01 of ${String(totalCount).padStart(2, '0')}`);
        }
      }

      // Close via browser back
      await page.goBack();
      await expect(viewer).toBeHidden();
    } else {
      // Esc closes desktop viewer
      await page.keyboard.press('Escape');
      await expect(viewer).toBeHidden();
    }

    // Re-open frame and click "Enquire about this artwork" -> prefills Contact form
    await firstFrame.click({ force: true });
    await page.waitForTimeout(200);
    if ((await page.getByRole('dialog').count()) === 0) {
      await firstFrame.click({ force: true });
      await page.waitForTimeout(350);
    }
    await page.getByRole('dialog').getByRole('button', { name: 'Enquire about this artwork' }).click();
    await page.waitForTimeout(700);
    await expect(page.locator('#contact-inquiry')).toContainText(`Enquiring about: ${ARTWORKS[0].title}`);
    await expect(page.locator('#contact-inquiry').getByLabel('Your message')).toHaveAttribute(
      'placeholder',
      'e.g. Is this still available in A3? Can I get it framed?'
    );
  });

  test('G. Creation images load, captions present, and mobile layout stays intact', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const creation = page.locator('#creation');
    await creation.scrollIntoViewIfNeeded();

    await expect(creation.locator('figure')).toHaveCount(1);
    await expect(creation).toContainText('Plate 01');

    // Step across stage thumbnails so each lazy-loaded Drive image enters viewport & loads
    const thumbButtons = creation.locator('[aria-label="Horizontal creation stage sequence"] button');
    const thumbCount = await thumbButtons.count();
    expect(thumbCount).toBe(6);
    for (let i = 0; i < thumbCount; i++) {
      await thumbButtons.nth(i).scrollIntoViewIfNeeded();
      await thumbButtons.nth(i).click();
      await page.waitForTimeout(150);
      await expectImagesLoaded(page, '#creation');
    }

    await assertNoHorizontalOverflow(page);
  });

  test('H. Commissions "What we create" strip and A5-A1 size visual prefill the form', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const comm = page.locator('#commissions');
    await comm.evaluate((el) => el.scrollIntoView({ behavior: 'auto' }));

    const text = await comm.innerText();
    expect(text).toContain('What we create');
    expect(text).toContain(CATEGORY_LABELS.studio.plural);
    expect(text).toContain(CATEGORY_LABELS['wall-painting'].plural);
    expect(text).toContain('Customised Orders');
    for (const sz of ['A5', 'A4', 'A3', 'A2', 'A1']) {
      await expect(
        comm.getByRole('button', { name: sz, exact: true })
      ).toBeVisible();
    }
    expect(text).not.toMatch(/₹|Rs\.|\bprice\b|Starting at/i);

    // Click A2 in proportional ISO size visual -> selects Size=A2 & shows context chip
    await comm.getByRole('button', { name: /Select A2 size/i }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('#contact-inquiry')).toContainText(
      `Enquiring about: ${CATEGORY_LABELS.studio.optionLabel} (A2)`
    );
    await expect(page.locator('#contact-inquiry label:has-text("Size")')).toBeVisible();

    // Click Wall Paintings Enquire button -> sets Wall painting & context chip & wall placeholder
    await page.evaluate(() => document.getElementById('commissions')?.scrollIntoView({ behavior: 'auto' }));
    await comm.locator('article').nth(1).getByRole('button', { name: 'Enquire' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('#contact-inquiry')).toContainText(
      `Enquiring about: ${CATEGORY_LABELS['wall-painting'].optionLabel}`
    );
    await expect(
      page.locator('#contact-inquiry').getByLabel('Wall size or location')
    ).toBeVisible();
    await expect(page.locator('#contact-inquiry').getByLabel('Your message')).toHaveAttribute(
      'placeholder',
      'e.g. A folk-art mural for my balcony wall, about 8 x 10 ft.'
    );

    // Click Customised Orders Enquire -> sets Custom order & custom placeholder
    await page.evaluate(() => document.getElementById('commissions')?.scrollIntoView({ behavior: 'auto' }));
    await comm.locator('article').nth(2).getByRole('button', { name: 'Enquire' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('#contact-inquiry')).toContainText('Enquiring about: Custom order');
    await expect(page.locator('#contact-inquiry').getByLabel('Your message')).toHaveAttribute(
      'placeholder',
      'e.g. A family portrait in Kalamkari style, A2, as a gift.'
    );
  });
});
