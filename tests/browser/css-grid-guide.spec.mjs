import { expect, test as base } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { checkedRecord, loadContent } from '../../src/build/content.mjs';
import { compareArticlePublication } from '../../src/build/article-media.mjs';
import { once } from 'node:events';
import { mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createAdminServer } from '../../src/admin/server.mjs';

const draftPrefix='/admin/draft-preview';
const openDraft=(page,studio,path)=>page.goto(studio+draftPrefix+path);
const test=base.extend({studio:[async ({},use)=>{
  const workspace=await mkdtemp(join(tmpdir(),'tcl-grid-drafts-'));
  await symlink(join(process.cwd(),'dist'),join(workspace,'dist'));
  const inventory=await loadContent(null,{includeUnpublished:true});
  const records=inventory.map(entry=>[fundamentals, practical].includes(entry.path) && entry.status === 'published'
    ? { ...checkedRecord({...entry,status:'draft',date:undefined}), authoredFile:entry.authoredFile } : entry);
  const server=await createAdminServer({root:workspace,apiKey:null,inventoryLoader:async()=>records});
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  try { await use('http://127.0.0.1:'+server.address().port); }
  finally {
    await new Promise(resolve=>server.close(resolve));
    await rm(workspace,{recursive:true,force:true});
  }
},{scope:'worker'}]});


const root='/articles/';
const fundamentals=root+'css-grid/';
const practical=root+'css-grid-responsive/';
const paths={
  fundamentals, sizing:fundamentals+'sizing/', placement:fundamentals+'placement/', alignment:fundamentals+'alignment/',
  responsive:practical, advanced:practical+'advanced/', layouts:practical+'patterns/', tools:practical+'tools/',
};
const inventory=(await loadContent(null,{includeUnpublished:true})).filter(entry=>entry.type==='article');
const articles=inventory.filter(entry=>['css-grid','css-grid-responsive'].includes(entry.slug));
const hasAdvanced=articles.some(entry=>entry.path===practical);
const availablePaths=Object.values(paths).filter(path=>hasAdvanced || !path.startsWith(practical));
const publishedGrid=articles.filter(entry=>entry.status==='published');
const published=inventory.filter(entry=>entry.status==='published').sort(compareArticlePublication);
const readingStart=published.find(entry=>entry.slug===published[0]?.seriesStart) || published[0];

test('Grid Fundamentals opens on the site and each saved Grid article is reviewable in Studio', async ({page,studio,request})=>{
  const figures=new Set();
  const messages=[];
  page.on('pageerror',error=>messages.push(error.message));
  await page.goto(root);
  for (const entry of articles) {
    await expect(page.getByRole('link',{name:entry.title,exact:true})).toHaveCount(entry.status==='published'?1:0);
  }
  const search=await (await request.get('/search-index.json')).json();
  for (const entry of articles) {
    expect(search.content.some(item=>item.url===entry.path)).toBe(entry.status==='published');
  }
  const preview = await request.get(paths.fundamentals);
  expect(preview.ok()).toBeTruthy();
  expect(await preview.text()).toContain('noindex');
  for (const path of availablePaths) {
    expect((await request.get(path)).status(),path).toBe(path.startsWith(fundamentals) || publishedGrid.some(entry=>path.startsWith(entry.path)) ? 200 : 404);
  }
  expect((await request.get(root+'css-grid-sizing/')).status()).toBe(404);
  await page.goto('/');
  await expect(page.getByRole('link',{name:'Read the latest'})).toHaveAttribute('href',readingStart?.path || paths.fundamentals);
  await page.goto(studio+'/admin/');
  await page.getByRole('button',{name:/^Drafts/}).click();
  for (const entry of articles) {
    const card=page.locator('.draft-card').filter({hasText:entry.title});
    await expect(card.getByRole('link',{name:'Preview draft'})).toHaveAttribute('href',draftPrefix+root+entry.slug+'/');
  }

  for (const entry of articles) {
    const path=root+entry.slug+'/';
    expect((await openDraft(page,studio,path)).ok()).toBeTruthy();
    await expect(page.getByRole('heading',{name:entry.title,level:1})).toBeVisible();
    const tabs=page.getByRole('navigation',{name:'Visual guide sections'});
    await expect(tabs.getByRole('link')).toHaveText(entry.visualGuide.sections.map(section=>section.label));
    await expect(tabs.locator('[aria-current="page"]')).toHaveAttribute('href',draftPrefix+path);
  }
  for (const path of availablePaths) {
    expect((await openDraft(page,studio,path)).ok(),path).toBeTruthy();
    await expect(page.locator('.guide-nav [aria-current="page"]')).toHaveAttribute('href',draftPrefix+path);
    for (const demo of await page.locator('[data-grid-demo]').all()) {
      const id=await demo.getAttribute('id');
      expect(figures.has(id),id).toBeFalsy();
      figures.add(id);
      const captionPadding=await demo.locator('.grid-demo-caption').evaluate(el=>parseFloat(getComputedStyle(el).paddingBlockStart));
      expect(captionPadding,id).toBeGreaterThanOrEqual(10);
      const reset=demo.getByRole('button',{name:id==='grid-playground'?'Reset playground':'Reset',exact:true});
      await expect(reset).toBeVisible();
      await expect(demo.locator('.grid').first()).toHaveCSS('display',/grid/);
      await expect(demo.locator('.grid-controls select:not(.lab-select > select)')).toHaveCount(0);
      const range=demo.locator('input[type="range"]').first();
      if (await range.isVisible()) {
        const initial=await range.inputValue();
        await range.press('End');
        await expect(range).not.toHaveValue(initial);
        await reset.click();
        await expect(range).toHaveValue(initial);
      }
    }
  }
  expect([...figures].filter(id=>id.startsWith('grid-pattern-'))).toHaveLength(hasAdvanced?15:0);
  expect(figures.size).toBe(hasAdvanced?51:23);
  expect(messages).toEqual([]);
});

test('a beginner can predict where the fifth card lands and check it with the keyboard',async ({page,studio})=>{
  await openDraft(page,studio,paths.fundamentals);
  await expect(page).toHaveURL(new RegExp(paths.fundamentals+'$'));
  await expect(page.getByRole('heading',{name:'CSS Grid Fundamentals',level:1})).toBeVisible();
  const demo=page.locator('#grid-first');
  const gridSwitch=demo.getByRole('checkbox',{name:'Use Grid'});
  await gridSwitch.press('Space');
  await expect(demo.locator('.grid')).toHaveCSS('display','block');
  await gridSwitch.press('Space');
  await expect(demo.locator('.grid')).toHaveCSS('display','grid');
  const columns=demo.getByLabel('Columns');
  await columns.press('ArrowLeft');
  await expect(columns).toHaveValue('2');
  const cards=await demo.locator('.item').evaluateAll(items=>items.map(item=>{
    const {top,left}=item.getBoundingClientRect();
    return {top,left};
  }));
  expect(cards[4].left).toBe(cards[0].left);
  expect(cards[4].top).toBeGreaterThan(cards[2].top);
  await page.getByText('Where does the fifth card go?',{exact:true}).press('Enter');
  await expect(page.getByText('The fifth card starts the third row', {exact:false})).toBeVisible();
  await expect(page.locator('#grid-anatomy').getByLabel('Added tracks')).toBeHidden();
});

test('Grid controls reuse the Lab select and align mixed controls on the same row',async ({page,studio})=>{
  await page.setViewportSize({width:1440,height:900});
  await openDraft(page,studio,paths.fundamentals+'#grid-anatomy');
  const lab=page.locator('#grid-anatomy');
  const picker=lab.getByLabel('Inspect item');
  const numbers=lab.getByLabel('Show line numbers');
  await expect(picker).toHaveCSS('appearance','none');
  const indicator=lab.locator('.lab-select > svg');
  await expect(indicator).toBeVisible();
  await expect(indicator).toHaveAttribute('aria-hidden','true');
  await expect(indicator).toHaveCSS('pointer-events','none');
  const center=async locator=>locator.evaluate(element=>{
    const rect=element.getBoundingClientRect();
    return rect.top+rect.height/2;
  });
  expect(Math.abs(await center(picker)-await center(numbers))).toBeLessThanOrEqual(1);
  await picker.selectOption('6');
  await expect(picker).toHaveValue('6');

  await page.setViewportSize({width:375,height:812});
  await lab.locator('summary').getByText('More settings').click();
  await expect(lab.getByLabel('Added tracks')).toBeVisible();
  const group = lab.locator('.grid-more-settings > div');
  await expect(group).toHaveCSS('grid-template-columns', /^\S+ \S+$/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);

  await page.emulateMedia({forcedColors:'active'});
  if (await page.evaluate(()=>matchMedia('(forced-colors: active)').matches)) {
    await expect(indicator).toBeHidden();
    await expect(picker).toHaveCSS('appearance','auto');
  }
});

test('area builder rejects fragmented areas and independent demos reset correctly',async ({page,studio})=>{
  await openDraft(page,studio,paths.placement+'#grid-area-builder');
  const example=page.locator('#grid-area-builder');
  const grid=example.locator('.grid');
  await expect(grid).toHaveCSS('grid-template-areas','"header header" "nav main" "footer footer"');
  const cell=example.getByLabel('Row 2, column 1');
  await cell.selectOption('header');
  await expect(cell).toHaveAttribute('aria-invalid','true');
  await expect(example.locator('.grid-message')).toContainText('rectangle');
  await expect(grid).toHaveCSS('grid-template-areas','"header header" "nav main" "footer footer"');
  await cell.selectOption('.');
  await expect(grid).toHaveCSS('grid-template-areas','"header header" ". main" "footer footer"');
  await example.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(grid).toHaveCSS('grid-template-areas','"header header" "nav main" "footer footer"');
  const placement=page.locator('#grid-placement');
  await placement.getByLabel('Column start').selectOption('3');
  await placement.getByLabel('Selected item').selectOption('2');
  await placement.getByLabel('Selected item').selectOption('1');
  await expect(placement.getByLabel('Column start')).toHaveValue('3');
  await expect(placement.locator('.item-1')).toHaveCSS('grid-column-start','3');
});

test('playground edits, validates and preserves items and tracks by session',async ({page,studio})=>{
  test.skip(!hasAdvanced,'The responsive Grid draft is local editorial work.');
  const path=paths.tools;
  await openDraft(page,studio,path);
  const sample=page.locator('#grid-playground');
  const preset=sample.getByLabel('Layout preset');
  await expect(preset).toBeVisible();
  for (const name of await preset.locator('option').allTextContents()) {
    await preset.selectOption(name);
    await expect(sample.locator('.item').first()).toBeVisible();
  }
  await preset.selectOption('Dashboard');
  const template=sample.getByLabel('Column template',{exact:true});
  const valid='100px minmax(0, 1fr) 100px';
  const css=sample.locator('[data-language="css"] pre');
  await template.fill(valid);
  await expect(css).toContainText(valid);
  await template.fill('1fr; color:red');
  await expect(template).toHaveAttribute('aria-invalid','true');
  await expect(css).toContainText(valid);
  await sample.getByText('Structured track editor',{exact:true}).click();
  await sample.getByRole('button',{name:'Add column track'}).click();
  await expect(css).toContainText(valid+' 1fr');
  await sample.getByRole('button',{name:'Move token 4 earlier'}).click();
  await expect(css).toContainText('100px minmax(0, 1fr) 1fr 100px');
  await sample.getByText('Grid items',{exact:true}).click();
  await sample.getByRole('button',{name:'Duplicate item'}).click();
  const label=sample.getByLabel('Item label');
  await label.fill('<em>Studio</em>');
  await sample.getByRole('button',{name:'Move item later'}).click();
  await expect(sample.locator('.item-3')).toHaveText('<em>Studio</em>');
  await expect(sample.locator('.item-3 em')).toHaveCount(0);
  await openDraft(page,studio,paths.responsive);
  await openDraft(page,studio,path);
  await expect(sample.locator('.item-3')).toHaveText('<em>Studio</em>');
  await expect(css).toContainText('100px minmax(0, 1fr) 1fr 100px');
  await sample.getByRole('button',{name:'Reset playground'}).click();
  await expect(sample.locator('.item')).toHaveCount(6);
  await expect(preset).toHaveValue('Basic grid');
});

test('reference filters by query and by entry type',async ({page,studio})=>{
  test.skip(!hasAdvanced,'The responsive Grid draft is local editorial work.');
  await openDraft(page,studio,paths.tools+'#ref-subgrid');
  const reference=page.locator('#grid-reference');
  await expect(reference.locator('.lab-select > select')).toBeVisible();
  await reference.getByLabel('Search Grid reference').fill('subgrid');
  await reference.getByLabel('Filter by').selectOption('keyword');
  await expect(reference.locator('section:visible')).toHaveCount(1);
  await expect(reference.locator('section:visible')).toHaveAttribute('id','ref-subgrid');
  await reference.getByLabel('Search Grid reference').fill('no-such-token');
  await expect(reference.getByRole('status')).toHaveText('0 entries');
});

test('reordered specimen retains keyboard order and a visible focus indicator',async ({page,studio,browserName})=>{
  await openDraft(page,studio,paths.alignment+'#grid-focus-order');
  const demo=page.locator('#grid-focus-order');
  await demo.getByLabel('Reverse visual placement').check();
  const overview=demo.getByRole('link',{name:'Overview'});
  await demo.getByRole('region').focus();
  const tab=browserName==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab';
  await page.keyboard.press(tab);
  await expect(overview).toBeFocused();
  await expect(overview).toHaveCSS('outline-style','solid');
  await page.keyboard.press(tab);
  await expect(demo.getByRole('link',{name:'Schedule'})).toBeFocused();
  await expect(demo.locator('[data-measure]')).toContainText('Focus visits: Overview → Schedule');
  await expect(demo.locator('[data-measure]')).toContainText('Visual sequence: Contact');
});

test('static layout and all navigation survive disabled scripting',async ({browser,studio})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  try {
    const page=await context.newPage();
    await openDraft(page,studio,paths.fundamentals);
    await expect(page.locator('#grid-first .grid')).toHaveCSS('display','grid');
    await expect(page.locator('#grid-first .grid')).toHaveCSS('row-gap','16px');
    const tabs=page.getByRole('navigation',{name:'Visual guide sections'});
    await tabs.getByRole('link',{name:'Placement',exact:true}).click();
    await expect(page).toHaveURL(new RegExp(paths.placement+'$'));
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(paths.fundamentals+'$'));
    if (hasAdvanced) {
      await openDraft(page,studio,paths.responsive);
      await tabs.getByRole('link',{name:'Tools',exact:true}).click();
      await expect(page).toHaveURL(new RegExp(paths.tools+'$'));
      await expect(page.locator('#ref-grid-template-columns')).toBeVisible();
    }
  } finally {
    await context.close();
  }
});

test('reflows at representative widths, enlarged text, and system display settings',async ({page,studio})=>{
  for (const width of [320,375,768,1024,1440]) {
    await page.setViewportSize({width,height:840});
    for (const path of availablePaths) {
      await openDraft(page,studio,path);
      await expect(page.locator('h1')).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth),path+' at '+width).toBeLessThanOrEqual(width+1);
    }
  }
  await page.setViewportSize({width:320,height:780});
  await page.emulateMedia({reducedMotion:'reduce',forcedColors:'active'});
  if (!hasAdvanced) return;
  await openDraft(page,studio,paths.advanced+'#grid-sidebar');
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  const demo=page.locator('#grid-sidebar');
  await demo.getByRole('checkbox').check();
  await expect(demo.locator('.grid')).toHaveCSS('transition-duration','0s');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});

test('automated accessibility scan covers tutorials, examples, playground and reference',async ({page,studio})=>{
  for (const path of availablePaths) {
    expect((await openDraft(page,studio,path)).ok(),path).toBeTruthy();
    await expect(page.locator('.grid-article')).toBeVisible();
    if (path===paths.tools) {
      await page.locator('#grid-playground summary').getByText('Grid items',{exact:true}).click();
      await page.getByText('Visualization overlays',{exact:true}).click();
    }
    const result=await new AxeBuilder({page}).include('.grid-article')
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    expect(result.violations.map(({id,nodes})=>[id,nodes.map(n=>n.target)]),path).toEqual([]);
  }
});

test('the sizing readout reports resolved tracks and switches when a track changes',async ({page,studio})=>{
  await openDraft(page,studio,paths.sizing+'#grid-track-lab');
  const lab=page.locator('#grid-track-lab');
  await expect(lab.locator('[data-measure]')).toContainText(/3 visible columns \(80,/);
  await lab.getByLabel('Column one').selectOption('25%');
  const computed=await lab.locator('.grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns);
  const first=Number.parseFloat(computed);
  await expect(lab.locator('[data-measure]')).toContainText('('+Math.round(first*10)/10+',');
  await expect(lab.locator('[data-language="css"] pre')).toContainText('25% 1fr 2fr');
});

test('clipboard actions use the live HTML and CSS and report success',async ({page,studio})=>{
  test.skip(!hasAdvanced,'The responsive Grid draft is local editorial work.');
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      async writeText(text) { window.copiedGridSource=text; },
    }});
  });
  await openDraft(page,studio,paths.tools);
  const sample=page.locator('#grid-playground');
  await sample.getByLabel('Column template',{exact:true}).fill('15rem 1fr');
  const cssPanel=sample.locator('[data-language="css"]');
  await cssPanel.getByRole('button',{name:'Copy CSS'}).click();
  await expect.poll(()=>page.evaluate(()=>window.copiedGridSource)).toContain('15rem 1fr');
  const htmlPanel=sample.locator('[data-language="html"]');
  await htmlPanel.locator('summary').click();
  await htmlPanel.getByRole('button',{name:'Copy HTML'}).click();
  await expect.poll(()=>page.evaluate(()=>window.copiedGridSource)).toContain('<div class="item item-1">One</div>');
  await sample.getByRole('button',{name:'Copy complete example'}).click();
  await expect(sample.locator('[data-grid-status]')).toHaveText('Complete example copied.');
  expect(await page.evaluate(()=>window.copiedGridSource)).toMatch(/<!doctype html>[\s\S]+15rem 1fr[\s\S]+item-1/);
});
