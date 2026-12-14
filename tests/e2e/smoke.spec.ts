import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { ART_FORMS } from '../../src/data/artForms';
import { ARTWORKS } from '../../src/data/artworks';
import { CATEGORY_LABELS } from '../../src/data/types';

function readEnvFlag(name: string): string {
  if (process.env[name]) return process.env[name]!.trim();
  for (const file of ['.env.local', '.env']) {
    const full = path.resolve(process.cwd(), file);
    if (!fs.existsSync(full)) continue;
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(new RegExp(`^${name}=(.*)$`));
      if (m) return m[1].trim();
    }
  }
  return '';
}

test.describe('Pre-deploy Smoke Suite', () => {
  test('1. Loads: 200, title, zero console errors, zero failed requests, no overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedRequests: string[] = [];
    const drive429s: string[] = [];

    page.on('response', (res) => {
      if (res.status() === 429 && res.url().includes('googleusercontent.com')) {
        drive429s.push(res.url());
      }
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (text.includes('429') && drive429s.length > 0) return;
        consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('requestfailed', (req) => {
      const url = req.url();
      const err = req.failure()?.errorText ?? '';
      if (err.includes('ERR_ABORTED') || err.includes('NS_BINDING_ABORTED')) return;
      if (url.includes('googleusercontent.com') || url.includes('drive.google.com')) {
        drive429s.push(`${url} (${err})`);
        return;
      }
      failedRequests.push(`${req.method()} ${url} (${err})`);
    });

    const res = await page.goto('/', { waitUntil: 'networkidle' });
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/Chitrakatha/i);

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

    if (drive429s.length > 0) {
      console.log(`[Drive 429s ignored]: ${drive429s.join(', ')}`);
    }
    expect(consoleErrors, `Console errors: ${consoleErrors.join('; ')}`).toEqual([]);
    expect(pageErrors, `Page errors: ${pageErrors.join('; ')}`).toEqual([]);
    expect(failedRequests, `Failed requests: ${failedRequests.join('; ')}`).toEqual([]);
  });

  test('2. Images: every visible img has naturalWidth > 0 after scrolling through page', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const brokenSlots = new Set<string>();
    const stops = ['#home', '#our-story', '#art-forms', '#gallery', '#creation', '#commissions', '#contact', 'footer'];

    for (const sel of stops) {
      await page.locator(sel).scrollIntoViewIfNeeded();
      await expect
        .poll(
          async () => {
            const result = await page.evaluate(() => {
              const imgs = [...document.querySelectorAll('img')].filter((img) => {
                const style = getComputedStyle(img);
                if (style.display === 'none' || img.getClientRects().length === 0) return false;
                const rect = img.getBoundingClientRect();
                return rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
              });
              const pendingOrBroken = imgs
                .filter((img) => !img.complete || img.naturalWidth === 0)
                .map((img) => {
                  const sec = img.closest('section, footer, header');
                  const slot = sec?.id || sec?.tagName.toLowerCase() || 'unknown';
                  return `${slot}:${img.alt || img.src}`;
                });
              return pendingOrBroken;
            });
            return result;
          },
          { timeout: 20_000, intervals: [400, 800, 1200] }
        )
        .toEqual([])
        .catch(async () => {
          const brokenNow = await page.evaluate(() =>
            [...document.querySelectorAll('img')]
              .filter((img) => {
                const style = getComputedStyle(img);
                if (style.display === 'none' || img.getClientRects().length === 0) return false;
                const rect = img.getBoundingClientRect();
                return (
                  rect.bottom > 0 &&
                  rect.top < window.innerHeight &&
                  (!img.complete || img.naturalWidth === 0)
                );
              })
              .map((img) => {
                const sec = img.closest('section, footer, header');
                return `${sec?.id || sec?.tagName.toLowerCase() || 'unknown'}:${img.alt || img.src}`;
              })
          );
          for (const item of brokenNow) brokenSlots.add(item);
        });
    }

    expect([...brokenSlots], `Broken images: ${[...brokenSlots].join(' | ')}`).toEqual([]);
  });

  test('3. Navigation: headings sit below sticky header and previous section is not visible under it', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const isMobile = (page.viewportSize()?.width ?? 1280) < 1024;

    const navTargets = [
      { label: 'Our Story', id: 'our-story', prevId: 'home' },
      { label: 'Art Forms', id: 'art-forms', prevId: 'our-story' },
      { label: 'Gallery', id: 'gallery', prevId: 'art-forms' },
      { label: 'Creation', id: 'creation', prevId: 'gallery' },
      { label: 'Commissions', id: 'commissions', prevId: 'creation' },
    ];

    for (const target of navTargets) {
      if (isMobile) {
        await page.getByRole('button', { name: 'Open navigation menu' }).click();
        const drawer = page.locator('#mobile-exhibition-menu');
        await expect(drawer).toBeVisible();
        await drawer.getByRole('link', { name: new RegExp(target.label, 'i') }).click();
        await expect(drawer).toBeHidden();
      } else {
        await page.locator('header nav ul').getByRole('link', { name: target.label, exact: true }).click();
      }

      await expect
        .poll(
          async () => {
            return page.evaluate(
              ({ id, prevId }) => {
                const header = document.querySelector('header');
                const heading = document.getElementById(`${id}-heading`);
                const prev = document.getElementById(prevId);
                if (!header || !heading || !prev) return { ok: false, reason: 'missing element' };
                const hRect = header.getBoundingClientRect();
                const headRect = heading.getBoundingClientRect();
                const prevRect = prev.getBoundingClientRect();
                const headingBelowHeader =
                  headRect.top >= hRect.bottom - 2 &&
                  headRect.top <= hRect.bottom + 180 &&
                  headRect.bottom <= window.innerHeight;
                const prevNotUnderHeader = prevRect.bottom <= hRect.bottom + 4;
                return {
                  ok: headingBelowHeader && prevNotUnderHeader,
                  headerBottom: Math.round(hRect.bottom),
                  headingTop: Math.round(headRect.top),
                  prevBottom: Math.round(prevRect.bottom),
                };
              },
              { id: target.id, prevId: target.prevId }
            );
          },
          { timeout: 10_000, intervals: [150, 250, 400] }
        )
        .toMatchObject({ ok: true });
    }
  });

  test('4. Art Forms: 7 strips, clicking 3rd and 7th updates title, no card grid below', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const sec = page.locator('#art-forms');
    await sec.scrollIntoViewIfNeeded();

    const tabs = sec.getByRole('tab');
    await expect(tabs).toHaveCount(7);

    const panel = sec.getByRole('tabpanel');
    await tabs.nth(2).click();
    await expect(panel.getByRole('heading', { level: 3 })).toHaveText(ART_FORMS[2].title);

    await tabs.nth(6).click();
    await expect(panel.getByRole('heading', { level: 3 })).toHaveText(ART_FORMS[6].title);

    await expect(sec.getByRole('button', { name: 'Discover' })).toHaveCount(0);
    await expect(sec.getByRole('link', { name: 'Full essay' })).toHaveCount(0);
    expect(await sec.innerText()).not.toMatch(/Collection 0/i);
  });

  test('5. Gallery: counts add to 11, viewer opens/closes, mobile sticky bar hidden when open', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const isMobile = (page.viewportSize()?.width ?? 1280) < 768;
    const gallery = page.locator('#gallery');
    await gallery.scrollIntoViewIfNeeded();

    await gallery.getByRole('button', { name: 'All', exact: true }).click();
    await expect(gallery).toContainText('Showing 11 works');

    await gallery.getByRole('button', { name: CATEGORY_LABELS.studio.plural, exact: true }).click();
    const studioText = await gallery.innerText();
    const studioMatch = studioText.match(/Showing (\d+) works?/);
    const studioCount = studioMatch ? Number(studioMatch[1]) : 0;

    await gallery
      .getByRole('button', { name: CATEGORY_LABELS['wall-painting'].plural, exact: true })
      .click();
    const wallText = await gallery.innerText();
    const wallMatch = wallText.match(/Showing (\d+) works?/);
    const wallCount = wallMatch ? Number(wallMatch[1]) : 0;

    expect(studioCount).toBeGreaterThan(0);
    expect(wallCount).toBeGreaterThan(0);
    expect(studioCount + wallCount).toBe(11);

    await gallery.getByRole('button', { name: 'All', exact: true }).click();
    const firstFrame = gallery.locator('button[data-frame="0"]');
    await firstFrame.scrollIntoViewIfNeeded();
    await firstFrame.click({ force: true });

    const viewer = page.getByRole('dialog');
    await expect(viewer).toBeVisible();
    await expect(viewer).toContainText(ARTWORKS[0].title);

    const closeControl = viewer.getByRole('button', { name: /Close|Back to wall/i });
    await expect(closeControl).toBeVisible();

    if (isMobile) {
      await expect(page.getByRole('region', { name: 'Quick studio actions' })).toHaveCount(0);
    }

    await closeControl.click();
    await expect(viewer).toBeHidden();
  });

  test('6. Enquiry form: 3 options, placeholders, WhatsApp/Instagram visibility, Instagram toast & window.open', async ({
    page,
    browserName,
  }) => {
    const hasWhatsApp = readEnvFlag('VITE_WHATSAPP_NUMBER').replace(/[^\d]/g, '').length > 0;

    if (browserName === 'chromium') {
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    }

    await page.addInitScript(() => {
      (window as unknown as { __openedUrls: string[] }).__openedUrls = [];
      window.open = (url?: string | URL) => {
        (window as unknown as { __openedUrls: string[] }).__openedUrls.push(String(url ?? ''));
        return { closed: false } as Window;
      };
      const origWrite = navigator.clipboard?.writeText?.bind(navigator.clipboard);
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text: string) => {
            if (origWrite) {
              try {
                await origWrite(text);
              } catch {
                // Headless WebKit fallback
              }
            }
          },
        },
        configurable: true,
      });
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    const form = page.locator('#contact-inquiry');
    await form.scrollIntoViewIfNeeded();

    const group = form.getByRole('group', { name: 'What are you looking for?' });
    const options = group.getByRole('button');
    await expect(options).toHaveCount(3);

    const msgInput = form.getByLabel('Your message');
    await options.nth(0).click();
    await expect(msgInput).toHaveAttribute('placeholder', /peacock painting|living room/i);
    await options.nth(1).click();
    await expect(msgInput).toHaveAttribute('placeholder', /mural|balcony wall/i);
    await options.nth(2).click();
    await expect(msgInput).toHaveAttribute('placeholder', /portrait|Kalamkari|gift/i);

    const waBtn = form.getByRole('button', { name: 'Send on WhatsApp' });
    if (hasWhatsApp) {
      await expect(waBtn).toBeVisible();
    } else {
      await expect(waBtn).toHaveCount(0);
    }

    const igBtn = form.getByRole('button', { name: 'Message on Instagram' });
    await expect(igBtn).toBeVisible();

    await form.getByLabel('Your name').fill('Smoke Tester');
    await msgInput.fill('Testing enquiry form');
    await igBtn.click();

    await expect(form).toContainText('Message copied');
    const openedUrls = await page.evaluate(
      () => (window as unknown as { __openedUrls: string[] }).__openedUrls
    );
    expect(openedUrls.at(-1)).toContain('ig.me/m/chitrakathaa__');
  });

  test('7. Content lock: forbidden strings and Sindhu/Bhavya placement', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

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
      clone.querySelectorAll('footer [data-testid="names-line"]').forEach((el) => el.remove());
      const outsideFooterNames = clone.innerText;
      const namesLineText =
        document.querySelector('footer [data-testid="names-line"]')?.textContent ?? '';

      return { bodyText, headText, attrStrings, outsideFooterNames, namesLineText };
    });

    const forbidden = [
      /tabletop/i,
      /₹/,
      /\bRs\./,
      /\bprice\b/i,
      /Starting at/i,
      /VITE_/,
      /\.env/,
      /\bplaceholder\b/i,
      /\bLorem\b/i,
      /example\.com/i,
      /Living lineages/i,
      /Studio expressions/i,
      /Collection 0/i,
    ];

    for (const blob of [audit.bodyText, audit.headText, audit.attrStrings]) {
      for (const re of forbidden) {
        expect(blob, `Matched forbidden ${re}`).not.toMatch(re);
      }
    }

    expect(audit.namesLineText).toContain('Sindhu');
    expect(audit.namesLineText).toContain('Bhavya');
    expect(audit.outsideFooterNames).not.toMatch(/Sindhu|Bhavya/i);
    expect(audit.headText).not.toMatch(/Sindhu|Bhavya/i);
    expect(audit.attrStrings).not.toMatch(/Sindhu|Bhavya/i);
  });

  test('8. Routing: unknown path shows friendly 404 with link home; /#gallery lands on Gallery heading', async ({
    page,
  }) => {
    await page.goto('/some-unknown-path', { waitUntil: 'networkidle' });
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible();
    await expect(h1).toContainText('This story is not in our archive.');
    const homeLink = page.getByRole('link', { name: /Return to exhibition/i });
    await expect(homeLink).toBeVisible();
    await homeLink.click();
    await expect(page.locator('#home')).toBeVisible();

    await page.goto('/#gallery', { waitUntil: 'networkidle' });
    await expect
      .poll(
        async () => {
          return page.evaluate(() => {
            const header = document.querySelector('header');
            const heading = document.getElementById('gallery-heading');
            if (!header || !heading) return false;
            const hRect = header.getBoundingClientRect();
            const gRect = heading.getBoundingClientRect();
            return gRect.top >= hRect.bottom - 2 && gRect.top <= hRect.bottom + 180;
          });
        },
        { timeout: 10_000, intervals: [150, 300, 500] }
      )
      .toBe(true);
  });
});
