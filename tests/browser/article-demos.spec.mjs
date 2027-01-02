import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { articleDemos } from '../../src/build/article-demos.mjs';
import { readFeature } from '../../src/build/homepage-feature.mjs';
import { cssInAction } from '../../src/build/css-in-action.mjs';
import { loadContent } from '../../src/build/content.mjs';
const config = await readFeature();
const articles = (await loadContent()).filter(entry => entry.type === 'article');
async function openDemo(page, id) {
  await page.route('**/*', async route => {
    if (new URL(route.request().url()).pathname !== '/') return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace(/<section class="css-in-action"[\s\S]*?<\/section>/, cssInAction(articles, { config: { ...config, mode:'manual', pinned:id } })) });
  });
  await page.goto('/?example=' + id);
  // Place the demo before clicking so smooth fragment scrolling cannot move the target.
  await page.locator('#css-in-action').evaluate(async section => {
    await document.fonts.ready;
    section.scrollIntoView({behavior:'instant'});
  });
}
for (const [id, demo] of Object.entries(articleDemos)) {
  test(`${id}: real article demo, matching CSS, interactions and narrow reflow`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    if (id === 'scroll-state') await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async text => { window.copiedDemo = text; } },
      });
    });
    await openDemo(page, id);
    const workbench = page.locator('.article-demo');
    await expect(workbench).toBeVisible();
    expect(await page.locator('.css-in-action-code pre').textContent()).toBe(demo.css);
    const breakdown = page.getByRole('link', { name:'Read the full breakdown' });
    if (articles.some(article=>article.slug===id)) await expect(breakdown).toHaveAttribute('href', `/articles/${id}/`);
    else await expect(breakdown).toHaveCount(0);
    if (id === 'css-grid' || id.startsWith('css-grid-')) {
      const example = workbench.locator('.ad-track-demo');
      const layout = () => example.evaluate(grid => {
        const { gridTemplateColumns, gridAutoFlow, gap, justifyItems } = getComputedStyle(grid);
        const placement = [...grid.children].map(item => getComputedStyle(item).gridColumn);
        return { gridTemplateColumns, gridAutoFlow, gap, justifyItems, placement };
      });
      const before = await layout();
      await workbench.getByRole('checkbox').check();
      await expect.poll(layout).not.toEqual(before);
    } else if (id === 'css-logical-properties') {
      const toggle = workbench.getByRole('checkbox', { name: 'Show Arabic' });
      const notice = workbench.locator('.ad-notice:visible');
      await expect(notice).toHaveCSS('border-left-style', 'solid');
      await toggle.press('Space');
      await expect(notice).toHaveAttribute('lang', 'ar');
      await expect(notice).toHaveCSS('border-right-style', 'solid');
      await expect(notice).toHaveCSS('border-left-style', 'none');
      await toggle.press('Space');
      await expect(notice).toHaveAttribute('lang', 'en');
    } else if (id === 'when-is-modern-css-ready-for-production') {
      const heading = workbench.locator('.ad-headline');
      const toggle = workbench.getByRole('checkbox', { name: 'Balance lines' });
      await toggle.check();
      await expect(heading).toHaveCSS('text-wrap-style', 'balance');
      await toggle.uncheck();
      await expect(heading).toHaveCSS('text-wrap-style', 'auto');
    } else if (id === 'css-custom-properties') {
      const child = workbench.locator('.ad-variable-child');
      await workbench.getByLabel('Switch the outer accent').check();
      await expect(child).toHaveCSS('border-inline-start-color', 'rgb(66, 103, 71)');
      await workbench.getByLabel('Override the nested accent').check();
      await expect(child).toHaveCSS('border-inline-start-color', 'rgb(103, 80, 134)');
      await workbench.getByLabel('Switch the outer accent').uncheck();
      await expect(child).toHaveCSS('border-inline-start-color', 'rgb(103, 80, 134)');
      await expect(child.getByText('Uses a local override')).toBeVisible();
    } else if (id === 'flexbox-real-world-layouts') {
      const cards = page.locator('.ad-flexbox-lines');
      await expect(cards).toHaveCSS('flex-wrap','wrap');
      await page.getByLabel('Allow cards to wrap').uncheck();
      await expect(cards).toHaveCSS('flex-wrap','nowrap');
    } else if (id === 'specificity') {
      await page.getByLabel('Enable the ID rule').check();
      await expect(page.locator('.ad-id-winner')).toBeVisible();
      expect(await page.locator('#ad-invitation').evaluate(el=>getComputedStyle(el).borderColor)).toBe('rgb(32, 55, 43)');
    } else if (id === 'style-queries') {
      await page.getByLabel('Use the warm context').check();
      expect(await page.locator('.ad-style-card').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(250, 236, 218)');
    } else if (id === 'popovers-anchors') {
      await page.getByRole('button', {name:'Open reading note',exact:true}).click();
      await expect(page.locator('#ad-reading-note')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#ad-reading-note')).toBeHidden();
    } else if (id === 'page-transitions') {
      await page.getByRole('button',{name:'Open reading view'}).click();
      await expect(page.locator('.ad-page-caption')).toHaveText('The reading view');
    } else if (id === 'modern-resets') {
      await page.getByLabel('Apply a minimal baseline').check();
      expect(await page.locator('.ad-reset-box').evaluate(el=>getComputedStyle(el).boxSizing)).toBe('border-box');
    } else if (id === 'subgrid') {
      expect(await page.locator('.ad-grid-card').first().evaluate(el=>getComputedStyle(el).gridTemplateRows)).toContain('subgrid');
      await page.getByLabel('Share row tracks').uncheck();
      expect(await page.locator('.ad-grid-card').first().evaluate(el=>getComputedStyle(el).gridTemplateRows)).not.toContain('subgrid');
    } else if (id === 'text-margin-trim') {
      await page.getByLabel('Trim the second specimen').check();
      if (await page.evaluate(()=>CSS.supports('text-box-trim','trim-both'))) expect(await page.locator('.ad-trimmed').evaluate(el=>getComputedStyle(el).textBoxTrim)).toBe('trim-both');
    } else if (id === 'flex-safe') {
      await page.getByLabel('Add more invitations').check();
      expect(await page.locator('.ad-flex-row').evaluate(el=>getComputedStyle(el).justifyContent)).toBe('safe center');
    } else if (id === 'color-mix') {
      await page.getByRole('slider',{name:/Amber proportion/}).press('End');
      await expect(page.locator('output')).toHaveText('100%');
    } else if (id === 'smart-selectors') {
      await page.getByLabel('Include a cover image').uncheck();
      await expect(page.locator('.ad-selector-card img')).toHaveCount(0);
      expect(await page.locator('.ad-selector-card').evaluate(el=>getComputedStyle(el).borderWidth)).toBe('2px');
    } else if (id === 'calc-size') {
      const before = (await page.locator('.ad-intrinsic').boundingBox()).height;
      await page.getByLabel('Give this note extra room').check();
      if (await page.evaluate(()=>CSS.supports('block-size','calc-size(auto, size + 4rem)'))) await expect.poll(async ()=>(await page.locator('.ad-intrinsic').boundingBox()).height).toBeGreaterThan(before+40);
      else await expect(page.locator('.ad-fallback')).toBeVisible();
    } else if (id === 'the-layer-rule') {
      await page.getByLabel('Put the base layer last').check();
      await expect(page.locator('.ad-layer-reversed')).toBeVisible();
      expect(await page.locator('.ad-layer-reversed').evaluate(el=>getComputedStyle(el).borderColor)).toBe('rgb(32, 55, 43)');
    } else if (id === 'transition-behavior') {
      await page.getByLabel('Show reading note').uncheck();
      await expect(page.locator('.ad-discrete-note')).toBeHidden();
      await page.getByLabel('Show reading note').check();
      await expect(page.locator('.ad-discrete-note')).toBeVisible();
      await expect(page.locator('.ad-discrete-note')).toHaveCSS('opacity','1');
    } else if (id === 'sibling-index') {
      await page.getByRole('button',{name:'Show forty notes'}).click();
      await expect(page.locator('.ad-notes li')).toHaveCount(40);
      await expect(page.locator('.ad-notes li').last()).toHaveCSS('opacity','1');
    } else if (id === 'scroll-state') {
      const shelf = workbench.getByRole('region', { name: 'Scrollable CSS reading shelf' });
      const cards = shelf.locator('.ad-shelf-card');
      const labels = shelf.getByText('Snapped into place', { exact: true });
      const highlight = workbench.getByRole('checkbox', { name: 'Highlight the snapped card' });
      const fallback = workbench.getByText(demo.fallback);
      const supported = await page.evaluate(() => CSS.supports('container-type: scroll-state'));
      const snapTo = async index => {
        const card = cards.nth(index);
        const alignment = [0, 0.5, 1][index];
        const position = (card, alignment) => {
          const box = card.getBoundingClientRect();
          const shelf = card.parentElement.getBoundingClientRect();
          return box.left - shelf.left + (box.width - shelf.width) * alignment;
        };
        const delta = await card.evaluate(position, alignment);
        await shelf.evaluate((panel, delta) => {
          panel.scrollTo({ left: panel.scrollLeft + delta - 24, behavior: 'instant' });
        }, delta);
        await expect.poll(async () => Math.abs(await card.evaluate(position, alignment))).toBeLessThan(1);
      };
      await shelf.focus();
      await expect(shelf).toBeFocused();
      if (supported) {
        await expect(labels.first()).toBeVisible();
        await expect(labels.nth(1)).toBeHidden();
        await snapTo(1);
        await expect(labels.first()).toBeHidden();
        await expect(labels.nth(1)).toBeVisible();
        await expect(cards.nth(1).locator('.ad-shelf-entry')).toHaveCSS('border-top-color', 'rgb(163, 68, 12)');
        await highlight.press('Space');
        await expect(labels.nth(1)).toBeHidden();
        await snapTo(2);
        await expect(labels.last()).toBeHidden();
        await highlight.press('Space');
        await expect(labels.last()).toBeVisible();
        await expect(fallback).toBeHidden();
      } else {
        await snapTo(1);
        await snapTo(2);
        await expect(labels.last()).toBeHidden();
        await expect(highlight).toBeHidden();
        await expect(fallback).toBeVisible();
      }
      await snapTo(0);
      await expect.poll(() => shelf.evaluate(el => el.scrollLeft)).toBe(0);
      await page.getByRole('button', { name: 'Copy CSS', exact: true }).press('Enter');
      await expect(page.locator('.css-in-action-source [role="status"]')).toHaveText('CSS copied.');
      expect(await page.evaluate(() => window.copiedDemo)).toBe(demo.css);
    }
    await page.setViewportSize({width:320,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    const result = await new AxeBuilder({page}).include('#css-in-action').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(result.violations.map(item=>({id:item.id,nodes:item.nodes.map(node=>node.target)}))).toEqual([]);
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('all article demos have readable static fallbacks without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:900}});
  const page = await context.newPage();
  for (const id of Object.keys(articleDemos)) {
    await page.unrouteAll();
    await openDemo(page,id);
    await expect(page.locator('.article-demo')).toBeVisible();
    await expect(page.locator('.css-in-action-code pre')).toContainText(articleDemos[id].css);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    if (id === 'color-mix') await expect(page.locator('#ad-mix')).toBeHidden();
    if (id === 'page-transitions') await expect(page.getByRole('button',{name:'Open reading view'})).toBeHidden();
  }
  await context.close();
});
