import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { once } from 'node:events';
import { mkdtemp, symlink, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadContent, checkedRecord } from '../../src/build/content.mjs';
import { readMediaCatalog } from '../../src/build/article-media.mjs';
import { createAdminServer } from '../../src/admin/server.mjs';

const path = '/articles/flexbox-real-world-layouts/';
const test = base.extend({studio:[async ({},use)=>{
  const root = await mkdtemp(join(tmpdir(),'tcl-flex-review-'));
  await symlink(join(process.cwd(),'dist'),join(root,'dist'));
  const inventory = await loadContent(null,{includeUnpublished:true});
  // Exercise the private lifecycle even after an editor eventually publishes the guide.
  const records = inventory.map(entry => entry.path===path ? checkedRecord({...entry,status:'draft'}) : entry);
  const server = await createAdminServer({root,apiKey:null,inventoryLoader:async()=>records});
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  try { await use('http://127.0.0.1:'+server.address().port); }
  finally { await new Promise(resolve=>server.close(resolve)); await rm(root,{recursive:true,force:true}); }
},{scope:'worker'}]});
const demo = (page,id)=>page.locator(`figure[data-demo="${id}"]`);
const open = (page,studio,suffix='')=>page.goto(studio+'/admin/draft-preview'+path+suffix);
const source = (await loadContent(null,{includeUnpublished:true})).find(entry=>entry.path===path);
const sections = source.guide.sections.map(section=>section.path.slice(path.length));
const patterns = source.guide.pages.filter(view=>view.sectionPath).map(view=>view.path.slice(path.length));
test('Studio discovers the authored draft and the public site excludes it', async({page,studio,request})=>{
  await page.goto(studio+'/admin/');
  await page.getByRole('button',{name:/^Drafts/}).click();
  await page.getByRole('link',{name:'Preview draft'}).first().waitFor();
  const card=page.locator('.draft-card').filter({hasText:'CSS Flexbox: A Visual Guide'});
  await card.getByRole('link',{name:'Preview draft'}).click();
  await expect(page.locator('h1#article-title')).toHaveText('CSS Flexbox: A Visual Guide to Real-World Layouts');
  const cover = page.getByRole('img', {name:/ceramic tiles of different widths/});
  await expect(cover).toBeVisible();
  await expect.poll(() => cover.evaluate(image => image.naturalWidth)).toBe(1200);
  const coverResponse = await request.get(studio+'/admin/draft-preview'+path+'cover.jpg');
  expect(coverResponse.headers()['cache-control']).toBe('no-store');
  const published = await loadContent();
  const isPublic = published.some(entry=>entry.path===path);
  const { images } = await readMediaCatalog();
  expect((await request.get(images['flexbox-real-world-layouts'].path)).status()).toBe(isPublic ? 200 : 404);
  expect((await request.get(path)).status()).toBe(isPublic ? 200 : 404);
  expect((await request.get('/assets/layout-lab/lab.js')).status()).toBe(published.some(entry=>entry.demoIds.length) ? 200 : 404);
  const search = await (await request.get('/search-index.json')).json();
  expect(search.content.some(item=>item.url===path)).toBe(isPublic);
  for (const suffix of [...sections,...patterns]) {
    expect((await request.get(path+suffix)).status()).toBe(isPublic ? 200 : 404);
    const draft = await request.get(studio+'/admin/draft-preview'+path+suffix);
    expect(draft.status()).toBe(200);
    expect(draft.headers()['x-robots-tag']).toContain('noindex');
    expect(draft.headers()['cache-control']).toBe('no-store');
    expect(search.content.some(item=>item.url===path+suffix)).toBe(isPublic);
  }
  expect((await request.get(studio+'/admin/draft-preview'+path+'patterns/missing/')).status()).toBe(404);
  expect(await page.locator('.contents li a').count()).toBe(5);
  await open(page,studio,'#layout-empty');
  await expect(page).toHaveURL(/patterns\/empty-states\/#layout-empty$/);
  expect(await page.locator('main').count()).toBe(1);
});

test('guide navigation uses document routes and keeps the active link visible', async({page,studio})=>{
  await page.setViewportSize({width:320,height:800});
  await open(page,studio);
  const nav = page.getByRole('navigation',{name:'Visual guide sections'});
  await expect(nav.getByRole('link',{name:'Fundamentals'})).toHaveAttribute('aria-current','page');
  const patternsLink = nav.getByRole('link',{name:'Layout Patterns'});
  await patternsLink.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/patterns\/$/);
  await expect(page.locator('.guide-pattern-list > li > a')).toHaveCount(14);
  await expect(page.locator('.layout-demo, script[src$="/lab.js"]')).toHaveCount(0);
  const toolbar = page.getByRole('link',{name:/Search and filter toolbar/});
  await toolbar.scrollIntoViewIfNeeded();
  const indexScroll = await page.evaluate(()=>scrollY);
  await toolbar.click();
  await expect(page).toHaveURL(/patterns\/search-toolbar\/$/);
  await expect(patternsLink).toHaveAttribute('aria-current','location');
  await expect(page.getByRole('navigation',{name:'Breadcrumb'}).locator('[aria-current="page"]')).toHaveText('Search and filter toolbar');
  await expect(page.locator('.layout-demo')).toHaveCount(1);
  await page.goBack();
  await expect(page).toHaveURL(/patterns\/$/);
  await expect.poll(async()=>Math.abs(await page.evaluate(()=>scrollY) - indexScroll)).toBeLessThan(100);
  await page.goForward();
  await expect(page).toHaveURL(/patterns\/search-toolbar\/$/);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Search and filter toolbar');
  await open(page,studio,'cheat-sheet/#recipe-center');
  const current = nav.getByRole('link',{name:'Cheat Sheet'});
  await expect(current).toHaveAttribute('aria-current','page');
  await expect.poll(async()=>{
    const bar = await nav.boundingBox();
    const link = await current.boundingBox();
    return link.x >= bar.x - 1 && link.x + link.width <= bar.x + bar.width + 1;
  }).toBe(true);
  await expect(page.locator('.guide-bar')).toHaveCSS('position','sticky');
  const anchor = page.locator('#recipe-center');
  await expect.poll(async()=>{
    const bar = await page.locator('.guide-bar').boundingBox();
    return (await anchor.boundingBox()).y >= bar.y + bar.height - 1;
  }).toBe(true);
  await page.setViewportSize({width:320,height:400});
  await expect(page.locator('.guide-bar')).toHaveCSS('position','relative');
});
test('every option, width preset, source panel and reset stays synchronized',async({page,studio})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  for (const suffix of ['', ...patterns, 'deep-dive/', 'troubleshooting/', 'cheat-sheet/']) {
    await open(page,studio,suffix);
    if (await page.locator('.lab-model').count()) await page.locator('.lab-controls:visible').first().waitFor();
    const issues = await page.evaluate(()=>{
    const issues=[];
    function check(ok,message) { if (!ok) issues.push(message); }
    for (const figure of document.querySelectorAll('figure[data-demo]')) {
      const id=figure.dataset.demo, host=figure.querySelector('.lab-host'), root=host.shadowRoot;
      check(Boolean(root.querySelector('.sample').textContent.trim()),id+' static content');
      if (!figure.querySelector('.lab-model')) continue;
      const initialHTML=root.querySelector('.sample').innerHTML;
      const panel=figure.querySelector('[data-language="css"] code');
      const firstCSS=panel?.textContent;
      for (const select of figure.querySelectorAll('select')) {
        for (const option of select.options) {
          select.value=option.value;
          select.dispatchEvent(new Event('input',{bubbles:true}));
          if (panel) {
            const css=panel.textContent;
            check(!/LAB[a-z]+/.test(css),id+' unresolved source');
            const reference=new CSSStyleSheet();
            const model=JSON.parse(figure.querySelector('.lab-model').content.textContent);
            let active=css;
            for (const [from,to] of model.substitute) active=active.replaceAll(from,to);
            reference.replaceSync(active);
            const rules=sheet=>Array.from(sheet.cssRules,r=>r.cssText).join('\n');
            check(rules(reference)===rules(root.adoptedStyleSheets[0]),id+' CSS panel');
          }
        }
      }
      for (const button of figure.querySelectorAll('[data-preset]')) {
        button.click();
        check(figure.querySelector('[data-preset][aria-pressed="true"]')===button,id+' active preset');
        const actual=host.getBoundingClientRect().width;
        check(actual<=figure.querySelector('.lab-stage').clientWidth+1,id+' width cap');
        const width=Number(actual.toFixed(1));
        check(figure.querySelector('.lab-measure').textContent===width+' CSS px',id+' measured width');
        check(figure.querySelector('[data-width]').getAttribute('aria-valuetext')===width+' CSS pixels',id+' accessible width');
      }
      figure.querySelector('[data-reset]').click();
      check(panel?.textContent===firstCSS,id+' reset CSS');
      // Inline guide measurements can change after font loading.
      const plain = html=>html.replace(/ style="[^"]*"/g,'');
      check(plain(root.querySelector('.sample').innerHTML)===plain(initialHTML),id+' reset markup');
    }
    return issues;
  });
    expect(issues,suffix).toEqual([]);
  }
  await open(page,studio,'patterns/action-bars/');
  const group=demo(page,'flex-actions');
  await group.getByLabel('Action grouping').selectOption('1');
  await expect(group.locator('.sample .delete-action')).toHaveText('Delete');
  await group.locator('[data-language="html"] summary').click();
  await expect(group.locator('[data-language="html"] pre')).toContainText('>Delete</button>');
  expect(errors).toEqual([]);
});
test('Flexbox dimensions, wrapping, height fallback and independent resizing',async({page,studio})=>{
  await page.setViewportSize({width:1600,height:1000});
  await open(page,studio,'deep-dive/');
  const grow=demo(page,'flex-grow'), shrink=demo(page,'flex-shrink');
  const size=async el=>(await el.boundingBox()).width;
  expect(await size(grow.locator('.item-a'))).toBeCloseTo(286.67,0);
  expect(await size(grow.locator('.item-b'))).toBeCloseTo(193.33,0);
  expect(await size(shrink.locator('.item-a'))).toBeCloseTo(150,1);
  await shrink.getByLabel('B starting basis').selectOption('1');
  expect(await size(shrink.locator('.item-a'))).toBeCloseTo(187.5,1);
  expect(await size(shrink.locator('.item-b'))).toBeCloseTo(112.5,1);
  await open(page,studio,'patterns/equal-width-cards/');
  const cards=demo(page,'flex-equal-cards');
  const tops=()=>cards.locator('.card').evaluateAll(els=>new Set(els.map(el=>el.offsetTop)).size);
  await cards.getByRole('button',{name:'Wide',exact:true}).click();
  expect(await tops()).toBe(1);
  await cards.getByRole('button',{name:'Medium',exact:true}).click();
  expect(await tops()).toBe(2);
  await cards.getByRole('button',{name:'Narrow',exact:true}).click();
  expect(await tops()).toBe(3);
  await open(page,studio,'patterns/dialogs/');
  const dialog=demo(page,'flex-dialog');
  await dialog.getByLabel('Body content').selectOption('1');
  await expect(dialog.locator('.dialog-body')).toHaveCSS('overflow-y','auto');
  await dialog.getByLabel('Preview height').focus();
  await page.keyboard.press('Home');
  await expect(dialog.locator('.dialog-body')).toHaveCSS('overflow-y','visible');
  expect(await dialog.locator('.dialog').evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
  await open(page,studio,'troubleshooting/');
  const logical=demo(page,'flex-logical');
  const positions=await logical.locator('.account').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().left));
  expect(positions[0]).toBeGreaterThan(positions[1]);
});

test('the narrow growth slider reports settled item widths without moving focus', async ({ page, studio }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const time = new Date('2026-12-01T12:00:00Z');
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await open(page, studio,'deep-dive/');
  const example = demo(page, 'flex-grow');
  const slider = example.getByRole('slider', { name: 'Preview width' });
  const readout = example.locator('.lab-readout');
  const status = example.locator('.lab-controls').getByRole('status');
  await expect(status).toBeEmpty();
  await status.evaluate(el => {
    window.itemWidthAnnouncements = [];
    new MutationObserver(() => window.itemWidthAnnouncements.push(el.textContent)).observe(el, { childList: true });
  });

  await slider.press('Home');
  await expect(readout).toContainText('A: 100 → 75 px');
  const narrow = example.getByRole('button', { name: 'Narrow', exact: true });
  await expect(narrow).toHaveAttribute('aria-pressed', 'true');
  await page.clock.runFor(200);
  await slider.press('ArrowRight');
  await expect(narrow).toHaveAttribute('aria-pressed', 'false');
  await page.clock.runFor(200);
  await expect(status).toBeEmpty();
  await slider.press('ArrowRight');
  await expect(readout).toContainText('B: 100 → 76 px');
  await page.clock.runFor(350);

  const summary = 'Item A is 76 CSS pixels wide. Item B is 76 CSS pixels wide.';
  await expect(status).toHaveText(summary);
  await expect(slider).toHaveAttribute('aria-valuetext', '162 CSS pixels');
  await expect(slider).toBeFocused();

  await slider.press('ArrowRight');
  await slider.press('ArrowLeft');
  await page.clock.runFor(350);
  expect(await page.evaluate(() => window.itemWidthAnnouncements)).toEqual([summary]);

  await slider.press('Home');
  await example.getByRole('button', { name: 'Narrow', exact: true }).press('Enter');
  await page.clock.runFor(350);
  await expect(status).toHaveText('Preview 160 CSS px wide · ' + await readout.textContent());

  await slider.press('End');
  await example.getByRole('button', { name: 'Reset', exact: true }).press('Enter');
  await page.clock.runFor(350);
  const actual = await slider.getAttribute('aria-valuetext');
  await expect(status).toHaveText(`Reset. Preview ${actual.replace('pixels', 'px')} wide · ${await readout.textContent()}`);
});

test('copy uses the active CSS and announces success',async({page,studio,browserName,context})=>{
  if (browserName==='chromium') await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:studio});
  await open(page,studio);
  const example=demo(page,'flex-playground');
  await example.getByRole('combobox',{name:'flex-direction',exact:true}).selectOption('1');
  await example.getByRole('button',{name:'Copy CSS'}).click();
  await expect(example.getByText('Copied.',{exact:true})).toBeVisible();
  const text=await example.locator('[data-language="css"] pre').textContent();
  if (browserName==='chromium') expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(text);
  expect(text).toContain('flex-direction: column;');
});
test('static preview retains real layouts, code and anchors without scripting',async({browser,studio})=>{
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:800}});
  try {
    const page=await context.newPage();
    await open(page,studio,'#layout-navigation');
    await page.getByRole('link',{name:/Continue to Layout 01/}).click();
    await expect(page).toHaveURL(/patterns\/navigation-header\/#layout-navigation$/);
    await page.getByRole('link',{name:'Back to Layout Patterns'}).click();
    await expect(page.locator('.guide-pattern-list > li > a')).toHaveCount(14);
    await page.getByRole('link',{name:/Website navigation header/}).click();
    await expect(page.locator('.lab-controls:visible')).toHaveCount(0);
    await expect(demo(page,'flex-navigation').locator('.site-header')).toHaveCSS('display','flex');
    const nav = demo(page,'flex-navigation');
    await nav.getByText('Anatomy',{exact:true}).click();
    await expect(nav.locator('.site-nav')).toHaveCSS('outline-style','dashed');
    await open(page,studio,'deep-dive/');
    await expect(demo(page,'flex-grow').locator('.item-a')).toHaveCSS('flex-grow','2');
    await open(page,studio,'cheat-sheet/');
    const recipe=demo(page,'recipe-center');
    await recipe.locator('summary').click();
    await expect(recipe.locator('pre')).toContainText('justify-content: center');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  } finally { await context.close(); }
});
test('WCAG checks, 320px reflow, text spacing, RTL and color schemes',async({page,studio},info)=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:info.project.name.includes('mobile')?320:1440,height:900});
  const scheme=info.project.name.includes('mobile')?'dark':'light';
  await page.emulateMedia({colorScheme:scheme,reducedMotion:'reduce'});
  for (const suffix of [...sections,patterns[0]]) {
    await open(page,studio,suffix);
    const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(audit.violations.map(v=>({id:v.id,targets:v.nodes.slice(0,4).map(n=>n.target)})),suffix).toEqual([]);
  }
  await page.setViewportSize({width:320,height:800});
  await open(page,studio,'cheat-sheet/');
  const cheatSheet = page.locator('.table-scroll').filter({has:page.getByRole('columnheader',{name:'Common values',exact:true})}).first();
  expect(await cheatSheet.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
  expect(await cheatSheet.locator('tbody tr').first().evaluate(row=>row.getBoundingClientRect().height)).toBeLessThan(180);
  await open(page,studio,'patterns/navigation-header/');
  await page.evaluate(()=>{
    document.documentElement.dir='rtl';
    const spacing = new CSSStyleSheet();
    spacing.replaceSync('* { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important } p { margin-block-end:2em !important }');
    document.adoptedStyleSheets=[spacing];
    for (const host of document.querySelectorAll('.lab-host')) {
      host.shadowRoot.adoptedStyleSheets=[...host.shadowRoot.adoptedStyleSheets,spacing];
    }
  });
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  const control=demo(page,'flex-navigation').getByLabel('Preview width');
  await control.focus();
  await page.keyboard.press('Home');
  await expect(control).toBeFocused();
  expect(await control.evaluate(el=>el.matches(':focus-visible'))).toBe(true);
});
test('the fourteen copied HTML and CSS examples work in standalone documents',async({page,studio,browser})=>{
  const samples=[];
  for (const suffix of patterns) {
    await open(page,studio,suffix);
    samples.push(await page.locator('.layout-demo:has([data-language="html"])').evaluate(figure=>({
      html:figure.querySelector('[data-language="html"] pre').textContent,
      css:figure.querySelector('[data-language="css"] pre').textContent,
    })));
  }
  expect(samples).toHaveLength(14);
  const standalone=await browser.newPage();
  try {
    const selectors=['.site-header','.toolbar','.action-bar','.card-list','.card','.workspace','.dialog-layout','.person','.tag-list','.app-shell','.dashboard','.form-row','.split-layout','.empty-state'];
    for (const [i,sample] of samples.entries()) {
      await standalone.setContent('<!doctype html><meta charset="utf-8"><style>* { box-sizing:border-box } body { margin:0 }'+sample.css+'</style>'+sample.html);
      if (i===6) await standalone.locator('dialog').evaluate(dialog=>dialog.showModal());
      const element=standalone.locator(selectors[i]).first();
      await expect(element).toHaveCSS('display','flex');
      expect(await element.isVisible()).toBe(true);
      expect(await standalone.locator('label[for]').evaluateAll(labels=>labels.every(label=>Boolean(label.control)))).toBe(true);
    }
  } finally { await standalone.close(); }
});
test('all six troubleshooting corrections change real layout',async({page,studio})=>{
  await page.setViewportSize({width:1440,height:900});
  await open(page,studio,'troubleshooting/');
  const checks=[
    ['minimum','.flex-item',el=>el.getBoundingClientRect().width,'smaller'],
    ['icon','.icon',el=>el.getBoundingClientRect().width,'larger'],
    ['wrap','.container',el=>el.getBoundingClientRect().height,'larger'],
    ['widths','.item',el=>el.getBoundingClientRect().width,'larger'],
    ['scroll','.content',el=>el.clientHeight,'smaller'],
    ['margin','.last-item',el=>el.getBoundingClientRect().left,'larger'],
  ];
  for (const [id,selector,measure,expected] of checks) {
    const example=demo(page,'fix-'+id);
    const el=example.locator(selector).first();
    const initial=await el.evaluate(measure);
    await example.getByRole('combobox').selectOption('1');
    const corrected=await el.evaluate(measure);
    if (expected==='larger') expect(corrected,id).toBeGreaterThan(initial+1);
    else expect(corrected,id).toBeLessThan(initial-1);
  }
});

test('Custom Properties uses the same Lab surfaces, controls and source as Flexbox', async ({page, studio}, testInfo) => {
  await page.setViewportSize({width: 1280, height: 900});
  const styles = async example => example.evaluate(node => {
    const properties = {
      '.lab-stage': ['marginInlineStart', 'backgroundColor'],
      '.lab-window': ['backgroundColor', 'outlineColor', 'outlineStyle'],
      '.lab-controls': ['backgroundColor', 'borderTopColor', 'fontFamily', 'fontSize'],
      '.lab-presets button': ['backgroundColor', 'borderColor', 'borderRadius', 'minBlockSize', 'fontSize'],
      '.lab-range input': ['accentColor', 'minBlockSize'],
      '[data-reset]': ['color', 'textDecorationLine'],
      '.lab-source': ['backgroundColor', 'borderColor', 'borderRadius'],
      '.lab-code summary': ['minBlockSize', 'fontFamily', 'fontSize'],
    };
    return Object.fromEntries(Object.entries(properties).map(([selector, names]) => {
      const style = getComputedStyle(node.querySelector(selector));
      return [selector, names.map(name => style[name])];
    }));
  });
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    await open(page, studio, 'patterns/navigation-header/');
    const flex = demo(page, 'flex-navigation');
    await expect(flex.locator('.lab-controls')).toBeVisible();
    // Compare an unpressed preset in both figures.
    await flex.locator('.lab-range input').evaluate(node => {
      node.stepUp();
      node.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const reference = await styles(flex);
    await flex.screenshot({path:testInfo.outputPath('flexbox-' + colorScheme + '.png')});
    await page.goto(studio + '/articles/css-custom-properties/themes-and-layout/');
    const custom = page.locator('[data-cp=container]');
    await expect(custom.locator('.lab-controls')).toBeVisible();
    expect(await styles(custom)).toEqual(reference);
    await custom.screenshot({path:testInfo.outputPath('custom-properties-' + colorScheme + '.png')});
    if (colorScheme === 'dark') {
      const audit = await new AxeBuilder({page}).include('.cp-demo')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(audit.violations.map(item => ({id:item.id, targets:item.nodes.map(node=>node.target)}))).toEqual([]);
    }
  }
});
