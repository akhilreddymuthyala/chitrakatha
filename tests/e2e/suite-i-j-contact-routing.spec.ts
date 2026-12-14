import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { CONFIGURED_URL } from '../../playwright.config';
import { ARTWORKS } from '../../src/data/artworks';
import { CATEGORY_LABELS } from '../../src/data/types';

test.describe('Phase 2 I-J: Contact Channels, Routing, SEO Assets, 404', () => {
  test('I1. Unconfigured preview hides WhatsApp and email, keeps Instagram full-width', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const contact = page.locator('#contact');
    await contact.scrollIntoViewIfNeeded();

    const form = page.locator('#contact-inquiry');
    await expect(form.getByRole('button', { name: 'Send on WhatsApp' })).toHaveCount(0);
    await expect(form.getByRole('button', { name: 'Message on Instagram' })).toHaveCount(1);
    await expect(form.getByRole('button', { name: 'Prefer email? Send by email' })).toHaveCount(0);

    const directCard = contact.getByRole('heading', { name: 'Reach us directly' }).locator('..').locator('..');
    await expect(directCard).toContainText('@chitrakathaa__');

    const contactText = await contact.innerText();
    expect(contactText).not.toMatch(/VITE_|placeholder|\.env/i);

    // Category-specific placeholders & typed text preservation
    const msgInput = form.getByLabel('Your message');
    await expect(msgInput).toHaveAttribute(
      'placeholder',
      'e.g. An A3 peacock painting for my living room.'
    );
    await form.getByRole('button', { name: /Wall/i }).click();
    await expect(msgInput).toHaveAttribute(
      'placeholder',
      'e.g. A folk-art mural for my balcony wall, about 8 x 10 ft.'
    );
    await expect(form.getByLabel('Wall size or location')).toHaveAttribute(
      'placeholder',
      'e.g. Living room wall, 8 x 10 ft'
    );
    await form.getByRole('button', { name: /Custom/i }).click();
    await expect(msgInput).toHaveAttribute(
      'placeholder',
      'e.g. A family portrait in Kalamkari style, A2, as a gift.'
    );

    // Typed text is preserved when switching options
    await msgInput.fill('Custom family gift request');
    await form.getByRole('button', { name: /Studio/i }).click();
    await expect(msgInput).toHaveValue('Custom family gift request');
    await form.getByRole('button', { name: /Wall/i }).click();
    await expect(msgInput).toHaveValue('Custom family gift request');
  });

  test('I2. Configured env tests WhatsApp, Instagram clipboard toast, Email routing, validation, persistence', async ({
    page,
    browserName,
  }, testInfo) => {
    const isTouchProject =
      testInfo.project.name.includes('iPhone') ||
      testInfo.project.name.includes('Pixel') ||
      testInfo.project.name.includes('iPad');

    if (browserName === 'chromium') {
      try {
        await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], {
          origin: CONFIGURED_URL,
        });
      } catch {
        // Ignore if unsupported in current browser profile
      }
    }

    await page.addInitScript(() => {
      (window as unknown as { __openedUrls: string[] }).__openedUrls = [];
      (window as unknown as { __copiedTexts: string[] }).__copiedTexts = [];
      window.open = (url?: string | URL) => {
        (window as unknown as { __openedUrls: string[] }).__openedUrls.push(String(url ?? ''));
        return { closed: false } as Window;
      };
      const origWrite = navigator.clipboard?.writeText?.bind(navigator.clipboard);
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text: string) => {
            (window as unknown as { __copiedTexts: string[] }).__copiedTexts.push(String(text));
            if (origWrite) {
              try {
                await origWrite(text);
              } catch {
                // Headless Firefox/WebKit may disallow OS clipboard write without gesture
              }
            }
          },
        },
        configurable: true,
      });
    });

    await page.goto(CONFIGURED_URL, { waitUntil: 'networkidle' });
    const form = page.locator('#contact-inquiry');
    await form.scrollIntoViewIfNeeded();

    // Validation requires Name and Message
    await form.getByRole('button', { name: 'Send on WhatsApp' }).click();
    await expect(form).toContainText('Please add your name');
    await form.getByLabel('Your name').fill('Kavya Nair');
    await form.getByRole('button', { name: 'Message on Instagram' }).click();
    await expect(form).toContainText('Please add your message');

    // Size defaults to "Choose a size"; Art form defaults to "Not sure yet" with no numbering
    const sizeOptions = await form.getByLabel('Size').locator('option').allInnerTexts();
    expect(sizeOptions[0]).toBe('Choose a size');
    const options = await form.getByLabel('Art form').locator('option').allInnerTexts();
    expect(options[0]).toBe('Not sure yet');
    expect(options.some((o) => /^\d{2}\s/.test(o))).toBe(false);

    // Optional contact expander
    await expect(form.getByLabel('Email or phone')).toHaveCount(0);
    await form.getByRole('button', { name: '+ Add email or phone' }).click();
    await form.getByLabel('Email or phone').fill('+91 90000 11111');

    // Fill message & send via WhatsApp
    await form.getByLabel('Size').selectOption('A3');
    await form.getByLabel('Your message').fill('Looking for an A4 hand-painted study.');
    await form.getByLabel('Art form').selectOption('Kalamkari Style');
    await form.getByRole('button', { name: 'Send on WhatsApp' }).click();

    const waUrl = await page.evaluate(
      () => (window as unknown as { __openedUrls: string[] }).__openedUrls.at(-1) ?? ''
    );
    expect(waUrl.startsWith('https://wa.me/919876543210?text=')).toBe(true);
    const decodedWa = new URL(waUrl).searchParams.get('text') ?? '';
    expect(decodedWa).toContain(`${CATEGORY_LABELS.studio.optionLabel} (A3)`);
    expect(decodedWa).toContain('Art form: Kalamkari Style');
    expect(decodedWa).toContain('Name: Kavya Nair');
    expect(decodedWa).toContain('Contact: +91 90000 11111');
    expect(decodedWa).not.toMatch(/Sindhu|Bhavya|₹|Rs\.|\bprice\b/i);

    // Form stays populated after sending
    await expect(form.getByLabel('Your name')).toHaveValue('Kavya Nair');

    // Instagram copies message, opens ig.me, shows toast & remembers last channel
    await form.getByRole('button', { name: 'Message on Instagram' }).click();
    await expect(form).toContainText('Message copied. Paste it in the chat and press send.');
    const igUrl = await page.evaluate(
      () => (window as unknown as { __openedUrls: string[] }).__openedUrls.at(-1) ?? ''
    );
    expect(igUrl).toBe('https://ig.me/m/chitrakathaa__');
    const copiedIg = await page.evaluate(
      () => (window as unknown as { __copiedTexts: string[] }).__copiedTexts.at(-1) ?? ''
    );
    expect(copiedIg).toBe(decodedWa);

    // Email uses Gmail compose on desktop and mailto: on mobile touch
    if (isTouchProject) {
      await form.getByRole('button', { name: 'Prefer email? Send by email' }).click().catch(() => {});
      const openedUrls = await page.evaluate(
        () => (window as unknown as { __openedUrls: string[] }).__openedUrls
      );
      expect(openedUrls.some((u) => u.includes('mail.google.com'))).toBe(false);
    } else {
      await form.getByRole('button', { name: 'Prefer email? Send by email' }).click();
      const gmailUrl = await page.evaluate(
        () => (window as unknown as { __openedUrls: string[] }).__openedUrls.at(-1) ?? ''
      );
      expect(gmailUrl.startsWith('https://mail.google.com/mail/?view=cm&fs=1&to=desk%40chitrakatha-studio.org')).toBe(
        true
      );
    }

    // Last-used channel persisted in localStorage
    await page.reload({ waitUntil: 'networkidle' });
    const igClassAfterReload = await page
      .locator('#contact-inquiry')
      .getByRole('button', { name: 'Message on Instagram' })
      .getAttribute('class');
    expect(igClassAfterReload).toContain('bg-ink text-paper');
  });

  test('J. Footer tagline, social link, favicon, sitemap routes, deep links, and 404 recovery', async ({
    page,
    request,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const footer = page.getByRole('contentinfo');
    await expect(footer).toContainText('Made with love, just for you!');
    const namesLine = footer.getByTestId('names-line');
    await expect(namesLine).toHaveText('Sindhu & Bhavya');
    const namesMetrics = await namesLine.evaluate((el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        fontSize: parseFloat(style.fontSize),
        textAlign: style.textAlign,
        hasLinks: el.querySelectorAll('a, button, img, svg').length,
        rectBottom: rect.bottom,
      };
    });
    expect(namesMetrics.fontSize).toBeGreaterThanOrEqual(13);
    expect(namesMetrics.textAlign).toBe('center');
    expect(namesMetrics.hasLinks).toBe(0);

    // Ensure names-line is the last visible text in the footer and not covered on mobile
    await namesLine.scrollIntoViewIfNeeded();
    await expect(namesLine).toBeInViewport();
    const lastText = await footer.evaluate((f) =>
      f.innerText.trim().split('\n').map((s) => s.trim()).filter(Boolean).at(-1) ?? ''
    );
    expect(lastText).toBe('Sindhu & Bhavya');

    await expect(footer.getByRole('link', { name: '@chitrakathaa__' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/chitrakathaa__/'
    );

    const faviconRes = await request.get('/logo.jpg');
    expect(faviconRes.status()).toBe(200);

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain('Sitemap:');

    // Every sitemap.xml route renders cleanly without 404
    const sitemapXml = fs.readFileSync(
      path.resolve(process.cwd(), 'public', 'sitemap.xml'),
      'utf8'
    );
    const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBe(19);

    // Sample representative routes for deep link + refresh check
    for (const routePath of ['/art-forms/kalamkari', `/artworks/${ARTWORKS[0].slug}`]) {
      await page.goto(routePath, { waitUntil: 'networkidle' });
      await expect(page.getByRole('heading', { level: 1 })).not.toContainText(
        'This story is not in our archive.'
      );
      await page.reload({ waitUntil: 'networkidle' });
      await expect(page.getByRole('heading', { level: 1 })).not.toContainText(
        'This story is not in our archive.'
      );
    }

    // Legacy /artists/* deep links redirect cleanly to Home
    for (const legacyRoute of ['/artists', '/artists/sindhu', '/artists/anything']) {
      await page.goto(legacyRoute, { waitUntil: 'load' });
      await expect(page).toHaveURL(/\/$/);
      await expect(page.locator('#home')).toBeVisible();
    }

    // Unknown route shows friendly 404 with link home
    await page.goto('/missing-exhibition-room', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'This story is not in our archive.'
    );
    await page.getByRole('link', { name: /Return to exhibition/i }).click();
    await expect(page.locator('#home')).toBeVisible();
  });
});
