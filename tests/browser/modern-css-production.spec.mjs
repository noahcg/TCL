import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const path = '/articles/when-is-modern-css-ready-for-production/';

test('modern CSS comparisons preserve the default and update the displayed source', async ({ page }) => {
  await page.goto(path);
  await expect(page.locator('.table-scroll[tabindex="0"]')).toHaveCount(2);
  for (const [id, target, property, initial, enhanced, rule] of [
    ['wrap', '.article-title', 'text-wrap-style', 'auto', 'balance', 'text-wrap: balance'],
    ['layout', '.cards', 'display', 'flex', 'grid', '@supports (display: grid)'],
  ]) {
    const figure = page.locator(`[data-demo="production-${id}"]`);
    const preview = figure.locator(target);
    const source = figure.locator('[data-language="css"]');
    await expect(preview).toHaveCSS(property, initial);
    await figure.getByRole('combobox').selectOption('1');
    await expect(preview).toHaveCSS(property, enhanced);
    await source.locator('summary').press('Enter');
    await expect(source.locator('pre')).toContainText(rule);
    await figure.getByRole('button', {name:'Reset'}).press('Enter');
    await expect(preview).toHaveCSS(property, initial);
    await expect(source.locator('pre')).not.toContainText(rule);
  }
  const panels = page.locator('[data-demo="production-token"] .panel');
  await expect(panels.first()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(panels.last()).toHaveCSS('background-color', 'rgb(212, 163, 115)');
  const scan = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(scan.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
  await page.setViewportSize({width:320,height:900});
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
