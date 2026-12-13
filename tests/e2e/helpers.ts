import { expect, type Page } from '@playwright/test';

export function trackPageErrors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedRequests: string[] = [];
  const driveRateLimitNotes: string[] = [];

  page.on('response', (res) => {
    if (res.status() === 429 && res.url().includes('googleusercontent.com')) {
      driveRateLimitNotes.push(`429 rate-limited on ${res.url()}`);
    }
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (text.includes('429') && driveRateLimitNotes.length > 0) {
        return;
      }
      consoleErrors.push(text);
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(String(err));
  });
  page.on('requestfailed', (req) => {
    const url = req.url();
    const errText = req.failure()?.errorText ?? '';
    if (errText.includes('ERR_ABORTED') || errText.includes('NS_BINDING_ABORTED') || url.startsWith('mailto:')) {
      return;
    }
    if (url.includes('googleusercontent.com') || url.includes('drive.google.com')) {
      driveRateLimitNotes.push(`Drive request retryable failure: ${url} (${errText})`);
      return;
    }
    failedRequests.push(`${req.method()} ${url} (${errText})`);
  });

  return { consoleErrors, pageErrors, failedRequests, driveRateLimitNotes };
}

/**
 * Waits for every currently visible `<img>` inside `selector` (or document) to finish loading
 * with `naturalWidth > 0`. Retries once if an image is temporarily mid-flight.
 */
export async function expectImagesLoaded(page: Page, scopeSelector?: string) {
  await expect
    .poll(
      async () => {
        return page.evaluate((sel) => {
          const root = sel ? document.querySelector(sel) : document;
          if (!root) return { count: 0, broken: ['missing root'] };
          const imgs = [...root.querySelectorAll('img')].filter((img) => {
            const style = getComputedStyle(img);
            if (style.display === 'none' || img.getClientRects().length === 0) return false;
            const rect = img.getBoundingClientRect();
            return (
              rect.right > 0 &&
              rect.left < window.innerWidth &&
              rect.bottom > 0 &&
              rect.top < window.innerHeight
            );
          });
          const broken: string[] = [];
          for (const img of imgs) {
            if (!img.complete) {
              broken.push(`loading:${img.src}`);
            } else if (img.naturalWidth === 0) {
              broken.push(`broken:${img.src}`);
            }
          }
          return { count: imgs.length, broken };
        }, scopeSelector);
      },
      { timeout: 25_000, intervals: [500, 1000, 1500] }
    )
    .toMatchObject({ broken: [] });
}

export async function assertNoHorizontalOverflow(page: Page) {
  const result = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    result.scrollWidth,
    `Horizontal overflow: scrollWidth=${result.scrollWidth} > innerWidth=${result.innerWidth}`
  ).toBeLessThanOrEqual(result.innerWidth);
}
