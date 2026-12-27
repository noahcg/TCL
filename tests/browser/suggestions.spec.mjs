import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('reader can reach the suggestion form, recover from a failed delivery and submit', async ({ page, browserName }) => {
  await page.goto('/articles/container-query-units/');
  const cta = page.locator('.suggestion-cta a');
  await expect(page.locator('.suggestion-cta + .related-reading')).toHaveCount(1);
  await cta.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/suggest\/$/);
  await expect(page.getByRole('link', { name: 'Back to the Lounge' })).toHaveCount(0);
  const topic = page.getByLabel('What would you like me to cover?');
  const send = page.getByRole('button', { name: 'Send suggestion' });
  await send.click();
  await expect(topic).toBeFocused();
  await topic.fill('   ');
  expect(await topic.evaluate(input => input.validity.patternMismatch)).toBe(true);
  await topic.fill('How does subgrid work?');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Especially with nested cards.');
  await page.keyboard.press('Tab');
  await page.keyboard.type('reader@example.org');
  await expect(page.getByLabel('Your email')).toHaveValue('reader@example.org');
  // Mobile WebKit tabs between text fields. Enter on the email input submits the form.
  if (browserName !== 'webkit') {
    await page.keyboard.press('Tab');
    await expect(send).toBeFocused();
  }
  await page.route('**/api/suggest/', route => route.fulfill({ status: 503 }), { times: 1 });
  await page.keyboard.press('Enter');
  await expect(page.locator('.suggestion-form [role=status]')).toContainText('Suggestions are temporarily unavailable');
  await expect(topic).toHaveValue('How does subgrid work?');
  await send.click();
  await expect(page).toHaveURL(/\/suggest\/thanks\/$/);
  const confirmation = page.getByRole('main');
  await expect(confirmation.getByRole('heading', { name: 'Thanks for the idea', exact:true, level: 1 })).toBeVisible();
  await expect(confirmation).toContainText('No email was sent');
  await expect(confirmation.getByRole('link')).toHaveCount(0);
  await expect(confirmation.getByRole('button')).toHaveCount(0);
  await page.goBack();
  await expect(send).toBeEnabled();
});

test('suggestion controls fit, have accessible names and work without motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/articles/', '/suggest/', '/suggest/thanks/']) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).include(path === '/' ? '.home-request' : path === '/articles/' ? '.suggestion-cta' : 'main').include('.site-footer').analyze();
    expect(results.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
    for (const width of [320, 768, 1024, 1201, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (path !== '/suggest/thanks/') {
        expect((await page.locator('.suggestion-action').boundingBox()).height).toBeGreaterThanOrEqual(44);
      }
    }
  }
});

test.describe('native post', () => {
  test.use({ javaScriptEnabled: false });
  test('homepage invitation leads to anonymous submission', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.site-footer a[href="/suggest/"]')).toHaveCount(0);
    await expect(page.locator('.home-intro a[href="/suggest/"]')).toHaveCount(0);
    await expect(page.locator('#css-in-action a[href="/suggest/"]')).toHaveCount(0);
    await expect(page.locator('#css-in-action .css-in-action-heading-note')).toBeVisible();
    const invitation = page.getByRole('region', { name: 'What should I cover next?' });
    await expect(invitation).toBeVisible();
    await expect(page.locator('#css-in-action + #suggest-a-topic')).toHaveCount(1);
    await expect(page.locator('.home-composition:has(> #suggest-a-topic:last-child) + .home-topic-navigation')).toHaveCount(1);
    await invitation.getByRole('link', { name: 'Suggest a topic' }).click();
    await page.locator('[name=topic]').fill('Container queries');
    await page.locator('.suggestion-form button').click();
    await expect(page).toHaveURL(/\/suggest\/thanks\/$/);
    await expect(page.getByRole('heading', { name: 'Thanks for the idea', exact:true, level: 1 })).toBeVisible();
  });
});

test('archive action remains usable with extra spacing and enlarged text', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  if (browserName === 'chromium') await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/articles/');
  for (const selector of ['.suggestion-cta', '.suggestion-form']) {
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
      const sheet = document.styleSheets[0];
      sheet.insertRule('* { letter-spacing:.12em !important; word-spacing:.16em !important; line-height:1.5 !important }');
      sheet.insertRule('p { margin-bottom:2em !important }');
    });
    const action = page.locator(selector + ' .suggestion-action');
    await expect(action).toBeVisible();
    expect(await page.locator(selector).evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    if (selector === '.suggestion-cta') await action.click();
  }
});

test('rate-limit feedback retains CSS and keeps the form usable', async ({ page }) => {
  await page.goto('/suggest/');
  const topic = page.getByLabel('What would you like me to cover?');
  const details = page.getByLabel('Tell me a little more');
  const send = page.getByRole('button', { name: 'Send suggestion' });
  await topic.fill('CSS nesting and :has()');
  await details.fill('.card:has(> img) { --color: red; }');
  await page.route('**/api/suggest/', route => route.fulfill({ status: 429, headers: { 'Retry-After': '3600' } }), { times: 1 });
  await send.click();
  await expect(page.locator('.suggestion-form [role=status]')).toContainText('try again in an hour');
  await expect(details).toHaveValue('.card:has(> img) { --color: red; }');
  await expect(send).toBeFocused();
  await send.press('Enter');
  await expect(page).toHaveURL(/\/suggest\/thanks\/$/);
});
