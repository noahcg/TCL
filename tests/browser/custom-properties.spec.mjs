import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const route = '/articles/css-custom-properties/';
const chapters = [
  ['', 'Fundamentals', ['inheritance', 'button']],
  ['themes-and-layout/', 'Themes & Layout', ['theme', 'density', 'container']],
  ['states-and-motion/', 'States & Motion', ['states', 'typed']],
  ['color-and-tokens/', 'Color & Tokens', ['palette', 'tokens', 'pitfalls']],
  ['playground/', 'Playground', ['system']],
];
const value = (element, property) => element.evaluate((node, name) => getComputedStyle(node).getPropertyValue(name).trim(), property);
const setInput = (input, next) => input.evaluate((element, setting) => {
  element.value = setting;
  element.dispatchEvent(new Event('input', { bubbles: true }));
}, next);

test('custom properties chapters share native navigation and distribute all eleven live figures', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400 && response.url().startsWith('http://127.0.0.1')) errors.push(response.url()); });
  await page.goto(route);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('CSS Custom Properties: The True Power of CSS Variables');
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /dynamic themes, configurable components/);
  await expect(page.locator('.article-cover')).toHaveAttribute('src', /css-custom-properties-\w+\.jpg/);
  await expect.poll(() => page.locator('.article-cover').evaluate(image => image.naturalWidth)).toBe(1200);
  await page.locator('.interior-article-lead').screenshot({ path: testInfo.outputPath('hero.png') });
  const tabs = page.locator('.guide-nav');
  await expect(tabs.getByRole('link')).toHaveCount(chapters.length);
  for (const [suffix, label, figureIds] of chapters) {
    if (suffix) await tabs.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(route + suffix + '$'));
    await expect(tabs.locator('[aria-current=page]')).toHaveText(label);
    const rail = page.getByRole('navigation', { name: 'On this page' });
    const links = await rail.locator('ul a').evaluateAll(items => items.map(item => document.getElementById(item.hash.slice(1))?.tagName));
    expect(links.length).toBeGreaterThan(0);
    expect(links.every(heading => ['H2', 'H3'].includes(heading))).toBe(true);
    await expect.poll(() => page.locator('[data-cp]').evaluateAll(figures => figures.map(figure => figure.dataset.cp))).toEqual(figureIds);
    const audit = await new AxeBuilder({ page }).include('.guide-bar').include('.cp-demo')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(audit.violations.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) }))).toEqual([]);
  }
  await page.goBack();
  await expect(tabs.locator('[aria-current=page]')).toHaveText('Color & Tokens');
  await page.goForward();
  await expect(tabs.locator('[aria-current=page]')).toHaveText('Playground');
  for (const width of [320, 768, 1360]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await tabs.screenshot({ path: testInfo.outputPath(`chapter-nav-${width}.png`) });
  }
  expect(errors).toEqual([]);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  expect(await page.locator('[data-cp=system]').evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  await page.emulateMedia({ forcedColors: 'active' });
  const system = page.locator('[data-cp=system]');
  await system.getByRole('combobox', { name: 'Theme', exact: true }).selectOption('espresso');
  await expect(system.locator('[data-readout]')).toContainText('Espresso');
  await page.goto('/articles/');
  await expect(page.locator(`a[href="${route}"]`).first()).toBeVisible();
});

test('chapter headers and reading rails use the article layout at desktop and phone widths', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1360, height: 920 });
  await page.goto(route);
  const hero = page.locator('.interior-article-lead');
  const spacing = async () => hero.evaluate(node => {
    const style = (selector, property) => getComputedStyle(node.querySelector(selector))[property];
    return [getComputedStyle(node).paddingBlockStart, getComputedStyle(node).paddingBlockEnd,
      style('.article-hero-grid', 'marginInlineStart'), style('.article-hero-grid', 'columnGap'),
      style('.interior-deck', 'marginBlockStart'), style('.article-hero-meta', 'marginBlockStart')];
  });
  const reference = await spacing();
  const cover = await hero.locator('.article-cover').getAttribute('src');
  await hero.screenshot({ path: testInfo.outputPath('fundamentals-desktop.png') });
  for (const [suffix, label] of chapters.slice(1)) {
    await page.goto(route + suffix);
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(label);
    await expect(hero.locator('.article-cover')).toHaveAttribute('src', cover);
    await expect(hero.locator('.article-hero-meta .article-actions')).toHaveAttribute('data-share-url', route + suffix);
    expect(await spacing()).toEqual(reference);
    const rail = page.getByRole('navigation', { name: 'On this page' });
    await expect(rail).toHaveCSS('position', 'sticky');
    await expect(rail.locator('details')).toHaveAttribute('open', '');
    const bounds = await rail.boundingBox();
    const prose = await page.locator('.article-layout .prose').boundingBox();
    expect(bounds.x + bounds.width).toBeLessThan(prose.x);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1360);
    if (suffix === 'color-and-tokens/') await hero.screenshot({ path: testInfo.outputPath('color-and-tokens-desktop.png') });
  }

  await page.goto(route + 'color-and-tokens/');
  for (const width of [390, 768, 1024]) {
    await page.setViewportSize({ width, height: 920 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 920 });
  await hero.screenshot({ path: testInfo.outputPath('color-and-tokens-phone.png') });
  const rail = page.getByRole('navigation', { name: 'On this page' });
  await expect(rail).toHaveCSS('position', 'static');
  await expect(rail.locator('details')).not.toHaveAttribute('open', '');
  await rail.locator('summary').press('Enter');
  await rail.getByRole('link', { name: 'Custom property pitfalls', exact: true }).press('Enter');
  await expect(page).toHaveURL(/#custom-property-pitfalls$/);
});

test('inheritance, button presets, scoped themes, density and native state selectors', async ({ page }) => {
  await page.goto(route);
  const demo = name => page.locator(`[data-cp=${name}]`);
  const inheritance = demo('inheritance');
  await setInput(inheritance.getByLabel('Document root', { exact: true }), '#215133');
  await expect(inheritance.locator('[data-node=component]')).toHaveText('Inherited · #215133');
  await inheritance.getByLabel('Override on parent').check();
  await expect(inheritance.locator('[data-node=component]')).toHaveText('Inherited · #487053');
  await inheritance.getByLabel('Override on component').check();
  await expect(inheritance.locator('[data-node=component]')).toHaveText('Local override · #72548b');
  await inheritance.getByRole('button', { name: /Reset/ }).click();
  await expect(inheritance.locator('[data-node=component]')).toHaveText('Inherited · #a44925');

  const button = demo('button');
  const sample = button.getByRole('link', { name: 'Browse articles' });
  for (const preset of ['Secondary', 'Outline', 'Compact', 'Large', 'Pill', 'Primary']) {
    await button.getByRole('button', { name: preset, exact: true }).click();
    expect(await value(sample, '--button-bg')).toMatch(/^#/);
  }
  for (const [name, setting, property, expected] of [
    ['Inline padding (rem)', '1.5', '--button-inline', '1.5rem'],
    ['Block padding (rem)', '1', '--button-block', '1rem'],
    ['Radius (rem)', '1.4', '--button-radius', '1.4rem'],
    ['Border width (px)', '3', '--button-border-width', '3px'],
    ['Font size (rem)', '1.275', '--button-size', '1.275rem'],
    ['Icon spacing (rem)', '.8', '--button-gap', '0.8rem'],
  ]) {
    await setInput(button.getByRole('slider', { name }), setting);
    expect(await value(sample, property)).toBe(expected);
  }
  await setInput(button.getByLabel('Background', { exact: true }), '#234334');
  await setInput(button.getByLabel('Text', { exact: true }), '#e4ffdf');
  expect(await value(sample, '--button-bg')).toBe('#234334');
  expect(await value(sample, '--button-color')).toBe('#e4ffdf');
  await button.getByLabel('Show icon').uncheck();
  await expect(button.locator('.cp-button-icon')).toBeHidden();
  await button.getByRole('button', { name: /Reset/ }).click();
  await expect(button.locator('.cp-button-icon')).toBeVisible();

  await page.goto(route + 'themes-and-layout/');
  const theme = demo('theme');
  const parent = theme.locator('.cp-theme-boundary');
  const nested = theme.locator('.cp-nested');
  const status = nested.getByRole('status');
  const configuration = theme.locator('[data-configuration]');
  await expect(theme.getByLabel('Nested theme')).toHaveValue('inherit');
  await expect(status).toHaveText('Inherits Daylight from the parent.');
  for (const name of ['golden', 'after', 'espresso', 'daylight']) {
    await theme.getByLabel('Parent theme').selectOption(name);
    await expect(parent).toHaveAttribute('data-theme', name);
    expect(await value(nested, '--accent')).toBe(await value(parent, '--accent'));
  }
  await theme.getByLabel('Nested theme').selectOption('espresso');
  await expect(status).toHaveText('Uses its own Espresso theme.');
  await theme.getByLabel('Parent theme').selectOption('golden');
  expect(await value(nested, '--accent')).toBe('#efae95');
  expect(await value(parent, '--accent')).toBe('#783817');
  await expect(configuration).toContainText('.cp-nested {');
  await theme.getByLabel('Nested theme').selectOption('inherit');
  await expect(status).toHaveText('Inherits Golden Hour from the parent.');
  expect(await value(nested, '--accent')).toBe('#783817');
  await expect(configuration).not.toContainText('.cp-nested {');
  await theme.getByLabel('Nested theme').selectOption('after');
  await theme.getByRole('button', { name: /Reset/ }).click();
  await expect(status).toHaveText('Inherits Daylight from the parent.');
  await expect(nested).not.toHaveAttribute('data-theme');

  const density = demo('density');
  for (const [preset, setting] of [['Compact', '0.65'], ['Spacious', '1.5'], ['Comfortable', '1']]) {
    await density.getByRole('button', { name: preset }).click();
    expect(await value(density.locator('.cp-collection'), '--density')).toBe(setting);
  }
  await density.getByRole('searchbox').fill('maiden');
  await expect(density.locator('[data-record]:visible')).toHaveCount(1);
  await density.getByRole('button', { name: 'Clear search' }).click();
  await expect(density.locator('[data-record]:visible')).toHaveCount(3);
  await density.getByRole('button', { name: /Reset/ }).click();

  await page.goto(route + 'states-and-motion/');
  const states = demo('states');
  await states.getByLabel('Save this article').check();
  await expect(states.locator('[data-readout]')).toContainText(':has(:checked)');
  await states.getByLabel('Email address').focus();
  await expect(states.locator('[data-readout]')).toContainText(':focus-within');
  await states.getByRole('button', { name: 'Check email' }).click();
  await expect(states.locator('[data-readout]')).toContainText(/user-invalid|Invalid email/);
  await states.getByLabel('Email address').fill('reader@example.com');
  await states.getByRole('button', { name: 'Check email' }).click();
  await expect(states.getByText('Email format accepted.')).toBeVisible();
  await states.getByLabel('Disable sample action').uncheck();
  await states.getByRole('button', { name: 'Sample action' }).click();
  await expect(states.getByRole('status')).toHaveText('Sample action activated.');
  await states.getByText('Reading notes', { exact: true }).click();
  await expect(states.locator('[data-readout]')).toContainText('[open]');
  await states.getByRole('button', { name: 'Extra notes' }).click();
  await expect(states.locator('[data-readout]')).toContainText('[aria-expanded="true"]');
  await states.getByRole('link', { name: 'Examples' }).click();
  await expect(states.getByRole('link', { name: 'Examples' })).toHaveAttribute('aria-current', 'page');
});

test('animation, width breakpoints, colors, token overrides and computed-value errors', async ({ page, isMobile }) => {
  await page.goto(route + 'states-and-motion/');
  const demo = name => page.locator(`[data-cp=${name}]`);
  const typed = demo('typed');
  await typed.getByRole('slider', { name: 'Target progress (%)' }).press('End');
  await setInput(typed.getByRole('slider', { name: 'Animation duration (ms)' }), '1300');
  await typed.getByLabel('Easing').selectOption('linear');
  await typed.getByRole('button', { name: 'Play animation' }).click();
  await expect(typed.getByRole('img', { name: 'Registered progress, 100%', exact: true })).toBeVisible();
  expect(await value(typed.locator('.cp-unregistered'), '--cp-untyped-progress')).toBe('100%');
  await expect.poll(async () => Number.parseFloat(await value(typed.locator('.cp-registered'), '--tcl-cp-progress'))).toBeLessThan(100);
  await expect.poll(() => value(typed.locator('.cp-registered'), '--tcl-cp-progress')).toBe('100%');
  await typed.getByRole('button', { name: 'Rotate gradient' }).click();
  await expect.poll(() => value(typed.locator('.cp-angle'), '--tcl-cp-angle')).toBe('310deg');
  await typed.getByLabel('Demonstrate reduced motion').check();
  expect(await value(typed.locator('.cp-record').first(), 'transition-duration')).toBe('0s');
  await typed.getByRole('button', { name: /Reset/ }).click();
  await expect(typed.getByRole('img', { name: 'Registered progress, 35%', exact: true })).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await value(typed.locator('.cp-record').first(), 'transition-duration')).toBe('0s');

  await page.goto(route + 'themes-and-layout/');
  const container = demo('container');
  for (const width of [280, 400, 480, 640, 800]) {
    await container.getByRole('button', { name: width + 'px', exact: true }).click();
    const measured = await container.locator('.cp-container').evaluate(node => node.getBoundingClientRect().width);
    expect(measured).toBeLessThanOrEqual(width);
    await expect(container.locator('[data-readout]')).toContainText(measured >= 480 ? 'Side by side' : 'Stacked');
  }
  const handle = container.locator('[data-drag]');
  if (!isMobile) {
    await handle.scrollIntoViewIfNeeded();
    const bounds = await handle.boundingBox();
    await page.mouse.move(bounds.x + 10, bounds.y + 10);
    await page.mouse.down();
    await page.mouse.move(bounds.x - 120, bounds.y + 10);
    await page.mouse.up();
    expect(await container.getByRole('slider').inputValue()).not.toBe('800');
  }
  await container.getByRole('button', { name: /Reset/ }).click();
  await expect(container.getByRole('slider')).toHaveValue('480');

  await page.goto(route + 'color-and-tokens/');
  const palette = demo('palette');
  const deep = palette.locator('[data-color=deep]');
  const original = await deep.textContent();
  for (const name of ['Forest', 'Slate', 'Brass', 'Terracotta']) await palette.getByRole('button', { name }).click();
  await palette.getByLabel('Hexadecimal color').fill('#3366bb');
  await expect(palette.locator('[data-color=base]')).toHaveText('#3366bb');
  await expect(deep).not.toHaveText(original);
  await expect(palette.locator('[data-readout]')).toContainText('Normal text AA');
  await expect(palette.locator('[data-readout]')).toContainText('Non-text AA');
  await palette.getByLabel('Hexadecimal color').fill('#bad');
  await expect(palette.getByLabel('Hexadecimal color')).toHaveAttribute('aria-invalid', 'true');
  await palette.getByRole('button', { name: /Reset/ }).click();
  await expect(deep).toHaveText(original);

  const tokens = demo('tokens');
  await setInput(tokens.getByLabel('Primitive color'), '#1a4433');
  await expect(tokens.locator('[data-token=local]')).toHaveText('Uses semantic · #1a4433');
  await tokens.getByLabel('Override action color').check();
  await tokens.getByLabel('Override button background').check();
  await expect(tokens.locator('[data-token=local]')).toContainText('Component override');
  await tokens.getByRole('button', { name: 'Reset component' }).click();
  await expect(tokens.locator('[data-token=local]')).toHaveText('Uses semantic · #35694a');
  await tokens.getByRole('button', { name: 'Reset semantic' }).click();
  await tokens.getByRole('button', { name: 'Reset primitive' }).click();
  await expect(tokens.locator('[data-token=local]')).toHaveText('Uses semantic · #a44925');
  await tokens.getByRole('button', { name: 'Reset design token dependencies' }).click();

  const pitfalls = demo('pitfalls');
  expect(await value(pitfalls.locator('.cp-old-alias'), 'border-inline-start-color')).toBe('rgb(164, 73, 37)');
  await setInput(pitfalls.getByLabel('Local accent'), '#3366bb');
  expect(await value(pitfalls.locator('.cp-local-alias'), 'border-inline-start-color')).toBe('rgb(51, 102, 187)');
  expect(await value(pitfalls.locator('[data-pitfall=untyped]'), 'color')).not.toBe(await value(pitfalls.locator('[data-pitfall=typed]'), 'color'));
  await pitfalls.getByLabel('Supply 20px as a color').uncheck();
  expect(await value(pitfalls.locator('[data-pitfall=untyped]'), 'color')).toBe(await value(pitfalls.locator('[data-pitfall=typed]'), 'color'));
  const cycle = pitfalls.locator('[data-pitfall=cycle]');
  expect(await value(cycle, '--value-a')).toBe('');
  await pitfalls.getByLabel('Create the circular dependency').uncheck();
  expect(await value(cycle, '--value-a')).toBe('#356949');
  await pitfalls.getByRole('button', { name: /Reset/ }).click();
  expect(await value(cycle, '--value-a')).toBe('');
});

test('final playground combines settings, copies the live CSS and supports resets', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async value => { window.copiedCSS = value; } },
  }));
  await page.goto(route + '#css-design-system-playground');
  await expect(page).toHaveURL(/\/playground\/#css-design-system-playground$/);
  await expect(page.locator('#css-design-system-playground')).toBeVisible();
  const system = page.locator('[data-cp=system]');
  for (const [preset, theme] of [['After-hours desk', 'after'], ['Compact catalogue', 'golden'], ['Reading room', 'daylight']]) {
    await system.getByRole('button', { name: preset }).click();
    await expect(system.locator('.cp-app')).toHaveAttribute('data-theme', theme);
  }
  await system.getByLabel('Override theme accent').check();
  await setInput(system.getByLabel('Custom accent'), '#24882c');
  for (const [name, next, property, expected] of [
    ['Density', '1.2', '--density', '1.2'],
    ['Base spacing (px)', '24', '--space-unit', '24px'],
    ['Corner radius (px)', '20', '--app-radius', '20px'],
    ['Typography scale (%)', '110', '--app-scale', '1.1'],
    ['Component padding (px)', '18', '--app-component-space', '18px'],
    ['Requested width (px)', '800', '--cp-width', '800px'],
  ]) {
    await setInput(system.getByRole('slider', { name, exact: true }), next);
    expect(await value(system.locator('.cp-system'), property)).toBe(expected);
  }
  await system.getByLabel('Demonstrate reduced motion').check();
  expect(await value(system.locator('.cp-record'), 'transition-duration')).toBe('0s');
  await system.getByRole('slider', { name: 'Reading goal' }).press('End');
  await expect(system.getByRole('img', { name: 'Registered progress, 100%', exact: true })).toBeVisible();
  await system.getByRole('slider', { name: 'Animation duration (ms)' }).press('End');
  await system.getByText('CSS', { exact: true }).click();
  await system.getByRole('button', { name: 'Copy complete CSS' }).click();
  await expect.poll(() => page.evaluate(() => window.copiedCSS)).toContain('--accent: #24882c');
  const copied = await page.evaluate(() => window.copiedCSS);
  expect(copied).toContain('--tcl-cp-progress: 100%');
  expect(copied).toContain('--surface: #fff5df');
  expect(copied).toContain('--space-unit: 24px');
  expect(copied).toContain('--cp-duration: 2000ms');
  expect(copied).toContain('@container cp-card (min-width: 480px)');
  for (const group of ['appearance', 'layout', 'motion']) await system.getByRole('button', { name: 'Reset ' + group }).click();
  await expect(system.getByLabel('Override theme accent')).not.toBeChecked();
  await expect(system.getByRole('slider', { name: 'Base spacing (px)' })).toHaveValue('16');
  await expect(system.getByRole('slider', { name: 'Animation duration (ms)' })).toHaveValue('600');
  await system.getByRole('button', { name: 'Reset design system playground' }).click();
  await expect(system.getByRole('img', { name: 'Registered progress, 35%', exact: true })).toBeVisible();
});

test('unenhanced article keeps the specimen and source visible', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:8869' + route);
    const example = page.locator('[data-cp=inheritance]');
    await expect(example.getByText('Inherited · #a44925').first()).toBeVisible();
    await expect(example.locator('.cp-controls')).toBeHidden();
    await expect(example.getByLabel('Custom property inheritance CSS')).toContainText('--sample-accent');
    await page.goto('http://127.0.0.1:8869' + route + '#responsive-components-with-container-queries');
    const oldLink = page.locator('.guide-legacy #responsive-components-with-container-queries');
    await expect(oldLink).toHaveAttribute('href', route + 'themes-and-layout/#responsive-components-with-container-queries');
    await oldLink.press('Enter');
    await expect(page.locator('.guide-nav [aria-current=page]')).toHaveText('Themes & Layout');
    await expect(page.locator('[data-cp=container]')).toBeVisible();
    const theme = page.locator('[data-cp=theme]');
    await expect(theme.getByRole('status')).toHaveText('Inherits Daylight from the parent.');
    await expect(theme.getByRole('combobox')).toHaveCount(0);
    await theme.locator('summary').click();
    await expect(theme.getByLabel('Theme inheritance CSS')).toContainText('--accent');
  } finally { await context.close(); }
});
