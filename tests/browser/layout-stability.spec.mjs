import { expect, test } from '@playwright/test';

test('delayed fonts, filters, and search results do not shift the initial viewport', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Layout Instability API required');
  await page.setViewportSize({ width: 820, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/\.woff2$|\/search-index\.json$|\/(?:site\.js|resources\.js|lounge-wordmark\.svg)$/, async route => {
    await new Promise(resolve => setTimeout(resolve, 350));
    await route.continue();
  });
  await page.addInitScript(() => {
    window.layoutShifts = [];
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.layoutShifts.push(entry.value);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  for (const [path, ready] of [
    ['/articles/container-query-units/', page.locator('.contents details:not([open])')],
    ['/quick-wins/?q=clamp', page.getByRole('searchbox', { name: 'Find a quick win' })],
    ['/resources/?q=mdn', page.getByRole('searchbox', { name: 'Search resources' })],
    ['/search/?q=subgrid', page.getByRole('heading', { name: 'From The Cascade Lounge' })],
  ]) {
    await page.goto(path);
    await expect(ready).toBeAttached();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const shift = await page.evaluate(() => window.layoutShifts.reduce((total, value) => total + value, 0));
    expect(shift, path).toBeLessThan(0.001);
  }
});

test('same-origin navigation opts into a crossfade only with motion enabled', async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener('pagereveal', event => { window.revealTransition = Boolean(event.viewTransition); });
  });
  await page.goto('/');
  test.skip(!await page.evaluate(() => 'PageRevealEvent' in window && 'viewTransition' in PageRevealEvent.prototype), 'Cross-document view transitions unavailable');

  for (const reducedMotion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Articles' }).click();
    await expect(page).toHaveURL(/\/articles\/$/);
    await expect.poll(() => page.evaluate(() => window.revealTransition)).toBe(reducedMotion === 'no-preference');
  }
});
