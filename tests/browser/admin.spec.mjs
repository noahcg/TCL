import AxeBuilder from '@axe-core/playwright';
import { checkedRecord, loadContent } from '../../src/build/content.mjs';
import { test, expect } from '@playwright/test';
import { mkdtemp, mkdir, readdir, writeFile, readFile, symlink, rm } from 'node:fs/promises';
import { once } from 'node:events';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { createAdminServer } from '../../src/admin/server.mjs';
import { demoArticles, readFeature } from '../../src/build/homepage-feature.mjs';

const testStudio = test.extend({
  authoredFlow: [false, { option: true }],
  researchEnabled: [true, { option: true }],
  studio: async ({ authoredFlow, researchEnabled }, use) => {
    const root = await mkdtemp(join(tmpdir(), 'tcl-board-'));
    const draft = { id: randomUUID(), ideaId: randomUUID(), type: 'quick-win', slug: 'a-draft-css-tip',
      title: 'A draft CSS tip', summary: 'A useful draft.', body: '```css\np { color: green; }\n```',
      code: 'p { color: green; }', note: '', difficulty: 'beginner', tags: ['css'],
      sources: [{ title: 'MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color' }] };
    const article = { ...draft, id: randomUUID(), type: 'article', slug: 'published-article',
      title: 'Published article', publishedAt: '2026-01-01T12:00:00.000Z' };
    const quickWin = { ...draft, id: randomUUID(), slug: 'published-css-tip', title: 'Published CSS tip',
      publishedAt: '2026-01-02T12:00:00.000Z' };
    const submittedRelease = { id: randomUUID(), draftId: article.id, status: 'submitted',
      title: article.title, type: article.type, slug: article.slug, commit: 'a'.repeat(40),
      createdAt: article.publishedAt, submittedAt: article.publishedAt, checks: 'Passed',
      config: { repository: 'test/lounge', branch: 'main' }, files: [], diff: '', pushed: [] };
    const readyRelease = { ...submittedRelease, id: randomUUID(), draftId: quickWin.id, status: 'ready',
      title: quickWin.title, type: quickWin.type, slug: quickWin.slug, submittedAt: null };
    await mkdir(join(root, '.tcl-admin'));
    await mkdir(join(root, 'content'));
    const homepageConfig = { ...JSON.parse(await readFile('content/homepage-feature.json','utf8')), mode:'monthly', startMonth:'2026-11', pinned:'container-queries', queue:['container-queries','fluid-type','aspect-ratio'], schedule:{}, usedDemos:['container-queries'], usedArticles:['container-query-units'] };
    homepageConfig.features['fluid-type'].topic = 'Fluid typography';
    await writeFile(join(root, 'content/homepage-feature.json'), JSON.stringify(homepageConfig));
    await symlink(join(process.cwd(), 'dist'), join(root, 'dist'));
    await writeFile(join(root, '.tcl-admin/state.json'), JSON.stringify({ version: 1, scans: [],
      drafts: [draft, article, quickWin], releases: [submittedRelease, readyRelease] }));
    let failPublication = false;
    const authored = { title:'Authored layout guide', type:'article', slug:'authored-layout-guide',
      authoredFile:'article-authored-layout-guide.json', path:'/articles/authored-layout-guide/', status:'draft' };
    const inventory = (await loadContent()).map(item => ({ ...item, authoredFile:undefined }));
    const authoredFolder = join(root, 'content', 'authored');
    await mkdir(authoredFolder);
    const server = await createAdminServer({ root, homepageBuilder: async () => {}, apiKey: researchEnabled ? 'test-only' : null,
      inventoryLoader: async () => {
        const saved = await Promise.all((await readdir(authoredFolder)).filter(name => name.endsWith('.json')).map(async name =>
          checkedRecord(JSON.parse(await readFile(join(authoredFolder, name), 'utf8')))));
        return [...inventory, ...saved, ...(authoredFlow ? [authored] : [])];
      },
      publisher: async draft => {
        if (failPublication) throw new Error('Publication failed for this test.');
        if (draft.authored) {
          expect(draft.savedFile).toBe(authored.authoredFile);
          authored.status = 'published';
          authored.date = '2026-12-01';
        }
      },
      livePreparer: async draft => {
        expect(draft.id).toBe(authored.path);
        return { ...readyRelease, id:randomUUID(), draftId:draft.id, title:authored.title, slug:authored.slug, type:authored.type };
      }, liveSubmitter: async release => {
        release.status = 'submitted';
        release.submittedAt = release.createdAt;
      } });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    try {
      await use({ url: `http://127.0.0.1:${server.address().port}/admin/`, releaseId: readyRelease.id, failPublication: () => { failPublication = true; } });
    } finally {
      await server.waitForIdle();
      await new Promise(resolve => {
        server.close(resolve);
        // A browser tab can still be polling the Studio when this fixture exits.
        server.closeAllConnections();
      });
      await rm(root, { recursive: true, force: true });
    }
  },
});

testStudio.describe('article import', () => {
  testStudio.use({ researchEnabled: false, reducedMotion: 'reduce' });

  testStudio('imports ChatGPT Markdown without research and keeps an editable draft after reload', async ({ page, studio, isMobile }, testInfo) => {
    await page.goto(studio.url);
    const composer = page.getByRole('region', { name: 'Import an article' });
    const input = composer.getByRole('textbox', { name: 'Article text' });
    const submit = composer.getByRole('button', { name: 'Create article draft' });
    await expect(submit).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Scan the CSS web' })).toBeDisabled();
    await expect.poll(() => submit.evaluate(button => button.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    await composer.screenshot({ path: testInfo.outputPath('article-import.png') });
    expect(await new AxeBuilder({ page }).include('.article-import').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze().then(result => result.violations)).toEqual([]);

    async function createDraft() {
      if (isMobile) await submit.tap();
      else {
        await input.press('Tab');
        await expect(submit).toBeFocused();
        await page.keyboard.press('Enter');
      }
    }
    await input.fill('# Only a title');
    await createDraft();
    await expect(composer.getByRole('status')).toHaveText('Include the article body after the title.');
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('# Only a title');
    await expect(input).toHaveAttribute('aria-invalid', 'true');

    await page.emulateMedia({ forcedColors: 'active' });
    await input.fill('# Grid that fits\n\nTags: grid, layout\n\nPut the [MDN guide](https://developer.mozilla.org/en-US/docs/Web/CSS/grid) to work.\n\n## Try it\n\n- Add a grid.\n\n```css\n.cards { display: grid; }\n```');
    await createDraft();
    const editor = page.getByRole('dialog', { name: 'Review your draft' });
    await expect(editor).toBeVisible();
    await expect(editor.getByLabel('Title', { exact: true })).toBeFocused();
    await expect(editor.getByLabel('Title', { exact: true })).toHaveValue('Grid that fits');
    await expect(editor.getByLabel('URL slug')).toHaveValue('grid-that-fits');
    await expect(editor.getByLabel('Summary')).toHaveValue('Put the MDN guide to work.');
    await expect(editor.getByLabel('Tags, separated by commas')).toHaveValue('grid, layout');
    await editor.getByRole('button', { name: 'Preview formatting' }).click();
    const preview = editor.getByRole('article', { name: 'Formatted draft preview' });
    await expect(preview.getByRole('heading', { name: 'Try it' })).toBeVisible();
    await expect(preview.getByRole('link', { name: 'MDN guide' })).toBeVisible();
    await expect(preview.locator('pre')).toHaveText('.cards { display: grid; }\n');
    await editor.getByRole('button', { name: 'Back to Markdown' }).click();
    await editor.getByRole('button', { name: 'Save draft to content' }).click();
    await expect(editor.getByRole('status')).toContainText('Saved to content/authored/article-grid-that-fits.json');
    await page.keyboard.press('Escape');
    await expect(editor).toBeHidden();
    await expect(page.getByRole('button', { name: 'Review & edit' }).first()).toBeFocused();
    await page.reload();
    await page.getByRole('button', { name: 'Drafts 2', exact: true }).click();
    await expect(page.locator('#board h3')).toContainText(['Grid that fits', 'A draft CSS tip']);
    await page.getByRole('link', { name: 'Preview saved draft' }).click();
    await expect(page.getByRole('heading', { name: 'Grid that fits', level: 1 })).toBeVisible();
    const back = page.getByRole('link', { name: 'Back to Editorial Studio' });
    await expect(back).toHaveAttribute('href', '/admin/#studio-drafts');
    expect(await back.evaluate(link => link.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    expect(await new AxeBuilder({ page }).include('.studio-preview-bar').withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze().then(result => result.violations)).toEqual([]);
    await back.press('Enter');
    await expect(page.getByRole('button', { name: 'Drafts 2' })).toBeFocused();
    await expect(page.locator('#board h3')).toContainText(['Grid that fits', 'A draft CSS tip']);
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await composer.evaluate(element => {
        const bounds = element.getBoundingClientRect();
        return bounds.left >= 0 && bounds.right <= innerWidth && element.scrollWidth <= element.clientWidth;
      })).toBe(true);
    }
  });
});

testStudio.describe('file-authored publication', () => {
  testStudio.use({ authoredFlow:true });
  testStudio('adds the saved article and opens the live approval dialog', async ({ page, studio }) => {
    await page.goto(studio.url);
    await page.getByRole('button', { name: 'Drafts 2', exact:true }).click();
    const card = page.locator('.draft-card').filter({ hasText:'Authored layout guide' });
    await expect(card.getByRole('link',{ name:'Preview draft' })).toHaveAttribute('href','/admin/draft-preview/articles/authored-layout-guide/');
    await card.getByRole('button',{ name:'Add to local site' }).press('Enter');
    await expect(page.getByRole('button',{ name:'Published 3', exact:true })).toHaveAttribute('aria-pressed','true');
    await expect(card.getByRole('link',{ name:'View local preview' })).toHaveAttribute('href','/admin/local-preview/articles/authored-layout-guide/');
    await card.getByRole('button',{ name:'Review live publication' }).click();
    const review = page.getByRole('dialog',{name:'Review live publication'});
    await expect(review).toContainText('Authored layout guide');
    await expect(review.getByRole('button',{name:'Approve & publish live'})).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(review).toBeHidden();
  });
});

testStudio('published content leaves Drafts, has its own counts and filters, and stays separated after reload', async ({ page, studio }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(studio.url);
  await expect(page.locator('#draft-count')).toHaveText('1');
  await expect(page.locator('#published-count')).toHaveText('2');
  await page.getByRole('button', { name: 'Drafts 1', exact: true }).click();
  await expect(page.locator('#board h3')).toHaveText(['A draft CSS tip']);
  await page.getByRole('button', { name: 'Published 2', exact: true }).click();
  await expect(page.locator('#board h3')).toHaveText(['Published CSS tip', 'Published article']);
  await expect(page.locator('#board')).toContainText('Added to local site');
  await expect(page.locator('#board')).toContainText('Sent for live deployment');
  await page.getByLabel('Content type').selectOption('article');
  await expect(page.locator('#board h3')).toHaveText(['Published article']);
  await page.getByRole('button', { name: 'View publication', exact: true }).click();
  await expect(page.locator('#live-review')).toBeVisible();
  await expect(page.locator('#live-status')).toContainText('Sent for production deployment.');
  await expect(page.locator('#approve-live')).toBeHidden();
  await page.getByRole('button', { name: 'Close live publication review' }).click();
  await page.getByRole('button', { name: 'View content', exact: true }).click();
  await expect(page.locator('#editor-heading')).toHaveText('Published article');
  await expect(page.locator('#draft-title')).toHaveAttribute('readonly', '');
  await expect(page.locator('#save-draft')).toBeDisabled();
  await page.getByRole('button', { name: 'Close draft editor' }).click();
  await page.getByLabel('Content type').selectOption('all');
  await page.getByRole('button', { name: 'Drafts 1', exact: true }).click();
  await page.getByRole('button', { name: 'Review & edit' }).click();
  await page.getByLabel('I’ve reviewed the code, sources, and browser-support claims.').check();
  await page.getByRole('button', { name: 'Add to local site', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Published 3', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#draft-count')).toHaveText('0');
  await expect(page.locator('#board h3')).toHaveText(['A draft CSS tip', 'Published CSS tip', 'Published article']);
  await page.reload();
  await expect(page.locator('#draft-count')).toHaveText('0');
  await expect(page.locator('#published-count')).toHaveText('3');
  await page.getByRole('button', { name: 'Drafts 0', exact: true }).click();
  await expect(page.locator('#board .draft-card')).toHaveCount(0);
  await expect(page.locator('#board')).toContainText('A little room for your next draft.');
  await page.getByRole('button', { name: 'Published 3', exact: true }).click();
  await page.getByLabel('Content type').selectOption('quick-win');
  await expect(page.locator('#board h3')).toHaveText(['A draft CSS tip', 'Published CSS tip']);
  await page.setViewportSize({ width: 320, height: 780 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

testStudio('a failed publication stays in Drafts and does not inflate Published', async ({ page, studio }) => {
  studio.failPublication();
  await page.goto(studio.url);
  await page.getByRole('button', { name: 'Drafts 1', exact: true }).click();
  await page.getByRole('button', { name: 'Review & edit' }).click();
  await page.getByLabel('I’ve reviewed the code, sources, and browser-support claims.').check();
  await page.getByRole('button', { name: 'Add to local site', exact: true }).click();
  await expect(page.locator('#message')).toHaveText('Publication failed for this test.');
  await expect(page.getByRole('button', { name: 'Drafts 1', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#published-count')).toHaveText('2');
  await expect(page.locator('#board h3')).toHaveText(['A draft CSS tip']);
});

testStudio('live review preserves approval and recovers from a retryable request failure', async ({ page, studio }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const requests = [];
  let finishFirstRequest;
  let finishRetry;
  const firstResponse = new Promise(resolve => { finishFirstRequest = resolve; });
  const retryResponse = new Promise(resolve => { finishRetry = resolve; });
  await page.route('**/admin/api/deploy-live', async route => {
    requests.push(route.request().postDataJSON());
    if (requests.length === 1) {
      await firstResponse;
      await route.fulfill({ status: 500, json: { error: 'The publication request could not start.' } });
    } else {
      await retryResponse;
      await route.continue();
    }
  });

  try {
    await page.goto(studio.url);
    await page.getByRole('button', { name: 'Published 2', exact: true }).click();
    await page.getByRole('button', { name: 'Review live publication', exact: true }).press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Review live publication' });
    const approval = dialog.getByRole('checkbox');
    const action = page.locator('#approve-live');
    const status = dialog.getByRole('status');
    await expect(action).toBeDisabled();
    await approval.press('Space');
    await action.press('Enter');
    await expect.poll(() => requests.length).toBe(1);
    await expect(action).toBeDisabled();
    await expect(status).toBeFocused();
    await page.keyboard.press('Enter');
    await action.dispatchEvent('click');
    finishFirstRequest();

    await expect(status).toHaveText('The publication request could not start.');
    await expect(approval).toBeChecked();
    const retry = dialog.getByRole('button', { name: 'Retry publication' });
    await expect(retry).toBeEnabled();
    await expect(retry).toBeFocused();
    expect(requests).toHaveLength(1);

    await page.keyboard.press('Enter');
    await expect.poll(() => requests.length).toBe(2);
    await expect(retry).toBeDisabled();
    await expect(status).toBeFocused();
    await retry.dispatchEvent('click');
    finishRetry();
    await expect(status).toContainText('Sent for production deployment.');
    await expect(action).toBeHidden();
    expect(requests).toEqual(Array.from({ length: 2 }, () => ({ id: studio.releaseId, approved: true })));
  } finally {
    finishFirstRequest();
    finishRetry();
  }
});

testStudio('live review withholds retry when an accepted request loses its response', async ({ page, studio }) => {
  let requests = 0;
  await page.route('**/admin/api/deploy-live', async route => {
    requests++;
    const response = await route.fetch();
    expect(response.status()).toBe(202);
    await route.abort('failed');
  });
  await page.goto(studio.url);
  await page.getByRole('button', { name: 'Published 2', exact: true }).click();
  const opener = page.getByRole('button', { name: 'Review live publication', exact: true });
  await opener.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Review live publication' });
  const approval = dialog.getByRole('checkbox');
  const status = dialog.getByRole('status');
  const action = dialog.getByRole('button', { name: 'Approve & publish live', exact: true });
  await approval.press('Space');
  await action.press('Enter');
  await expect(status).toContainText('Could not confirm whether publication was accepted.');
  await expect(status).toBeFocused();
  await expect(approval).toBeChecked();
  await expect(action).toBeDisabled();
  await page.keyboard.press('Escape');
  await opener.press('Enter');
  await approval.press('Space');
  await expect(action).toBeDisabled();
  expect(requests).toBe(1);
});

testStudio('Escape and the close button protect unsaved draft edits', async ({ page, studio }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(studio.url);
  await page.getByRole('button', { name: 'Drafts 1', exact: true }).click();
  const opener = page.getByRole('button', { name: 'Review & edit', exact: true });
  const editor = page.locator('#editor');
  const close = page.getByRole('button', { name: 'Close draft editor' });
  const confirmation = page.getByRole('dialog', { name: 'Discard unsaved changes?' });
  const keep = confirmation.getByRole('button', { name: 'Keep editing' });
  const discard = confirmation.getByRole('button', { name: 'Discard changes' });
  const title = page.locator('#draft-title');
  const body = page.locator('#draft-body');
  const difficulty = page.getByLabel('Difficulty');

  await opener.press('Enter');
  await title.fill('An edited CSS tip');
  await body.fill('Edited Markdown.');
  await difficulty.selectOption('advanced');
  await body.press('Escape');
  await expect(confirmation).toBeVisible();
  await expect(keep).toBeFocused();
  const audit = await new AxeBuilder({ page }).include('#discard-draft')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(audit.violations).toEqual([]);
  expect(await confirmation.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.keyboard.press('Enter');
  await expect(confirmation).toBeHidden();
  await expect(body).toBeFocused();
  await expect(title).toHaveValue('An edited CSS tip');
  await expect(body).toHaveValue('Edited Markdown.');
  await expect(difficulty).toHaveValue('advanced');

  await page.mouse.click(3, 3);
  await expect(editor).toBeVisible();
  await expect(confirmation).toBeHidden();

  await close.press('Enter');
  await expect(keep).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(confirmation).toBeHidden();
  await expect(close).toBeFocused();
  await expect(body).toHaveValue('Edited Markdown.');

  await close.click();
  await expect(keep).toBeFocused();
  await discard.press('Enter');
  await expect(editor).toBeHidden();
  await expect(confirmation).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.press('Enter');
  await expect(title).toHaveValue('A draft CSS tip');
  await expect(body).toHaveValue('```css\np { color: green; }\n```');
  await expect(difficulty).toHaveValue('beginner');
  await page.keyboard.press('Escape');
  await expect(editor).toBeHidden();
  await expect(confirmation).toBeHidden();
  await expect(opener).toBeFocused();
});

testStudio('a draft closes cleanly after reverting or saving edits', async ({ page, studio }) => {
  await page.goto(studio.url);
  await page.getByRole('button', { name: 'Drafts 1', exact: true }).click();
  const opener = page.getByRole('button', { name: 'Review & edit', exact: true });
  const editor = page.locator('#editor');
  const close = page.getByRole('button', { name: 'Close draft editor' });
  const title = page.locator('#draft-title');

  await opener.press('Enter');
  await title.fill('Temporary title');
  await expect(page.locator('#editor-status')).toContainText('Unsaved edits');
  await title.fill('A draft CSS tip');
  await expect(page.locator('#editor-status')).toContainText('Review the code');
  await close.press('Enter');
  await expect(editor).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.press('Enter');
  await title.fill('A saved CSS tip');
  const save = page.getByRole('button', { name: 'Save draft to content' });
  await page.route('**/admin/api/save', route => route.fulfill({ status: 500, json: { error: 'Could not save the draft.' } }));
  await save.press('Enter');
  await expect(page.locator('#editor-status')).toHaveText('Could not save the draft.');
  await close.press('Enter');
  await expect(page.getByRole('button', { name: 'Keep editing' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(title).toHaveValue('A saved CSS tip');
  await page.unroute('**/admin/api/save');
  await save.press('Enter');
  await expect(page.locator('#editor-status')).toContainText('Saved to content/authored/');
  await expect(close).toBeEnabled();
  await close.press('Enter');
  await expect(editor).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.press('Enter');
  await expect(title).toHaveValue('A saved CSS tip');
});


testStudio('homepage dashboard edits, pins and persists the curated rotation', async ({ page, studio }) => {
  await page.goto(studio.url);
  const panel = page.locator('.homepage-panel');
  await expect(panel.getByRole('heading', { name: 'A Closer Look', exact: true })).toBeVisible();
  await panel.getByRole('button', { name: 'Edit copy & settings', exact: true }).click();
  await expect(page.locator('#homepage-form')).toBeVisible();
  await page.locator('#homepage-edit-topic').selectOption('fluid-type');
  await page.getByText('Advanced rotation settings', {exact:true}).click();
  await page.locator('#homepage-mode').selectOption('manual');
  await page.locator('#homepage-pinned').selectOption('fluid-type');
  await page.locator('#home-fluid-type-headline').fill('Type with a little more room.');
  await panel.getByRole('button', { name: 'Save & rebuild preview' }).click();
  await expect(page.locator('#homepage-status')).toContainText('Saved and local preview rebuilt');
  await expect(page.locator('#homepage-status')).toContainText('Fluid typography');
  await page.reload();
  await panel.getByRole('button', { name: 'Edit copy & settings', exact: true }).click();
  await page.locator('#homepage-edit-topic').selectOption('fluid-type');
  await expect(page.locator('#homepage-mode')).toHaveValue('manual');
  await expect(page.locator('#home-fluid-type-headline')).toHaveValue('Type with a little more room.');
  await expect(page.locator('#homepage-upcoming li')).toHaveCount(6);
});


testStudio('homepage notebook covers the article collection, filters and reflows accessibly', async ({ page, studio }, testInfo) => {
  await page.goto(studio.url);
  const panel = page.locator('.homepage-panel');
  const { features } = await readFeature();
  await expect(page.locator('#homepage-ready-count')).toHaveText(`${Object.keys(features).length} working demos available`);
  await expect(page.locator('#homepage-form')).toBeHidden();
  await page.evaluate(() => document.fonts.ready);
  await panel.screenshot({ path: testInfo.outputPath('homepage-overview.png') });
  await panel.getByRole('button', { name: /Article demos/ }).click();
  const articles = (await loadContent()).filter(entry => entry.type === 'article');
  await expect(page.locator('.homepage-proposal')).toHaveCount(articles.length - 1);
  await page.locator('#homepage-idea-state').selectOption('all');
  await expect(page.locator('.homepage-proposal')).toHaveCount(articles.length);
  await page.getByRole('searchbox', { name: 'Find an article or demo' }).fill('text-margin-trim');
  await expect(page.locator('.homepage-proposal')).toHaveCount(1);
  await page.locator('.homepage-proposal summary').press('Enter');
  await expect(page.locator('.homepage-proposal-body')).toContainText('text-box-trim');
  await page.setViewportSize({ width: 320, height: 900 });
  const box = await panel.boundingBox();
  expect(box.width).toBeLessThanOrEqual(320);
  expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  const result = await new AxeBuilder({ page }).include('.homepage-panel').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(result.violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target) }))).toEqual([]);
});


testStudio('compact homepage switcher persists demo history and excludes demonstrated ideas', async ({ page, studio }) => {
  await page.goto(studio.url);
  const panel = page.locator('.homepage-panel');
  await expect(page.locator('#homepage-quick-demo')).toBeEnabled();
  await page.setViewportSize({ width: 1440, height: 1000 });
  expect((await panel.boundingBox()).height).toBeLessThan(570);
  await page.locator('#homepage-quick-demo').selectOption('aspect-ratio');
  await page.getByRole('button', { name: 'Use demo', exact: true }).click();
  await expect(page.locator('#homepage-current-topic')).toHaveText('Aspect ratio');
  await expect(page.locator('#homepage-status')).toContainText('History saved');
  await page.reload();
  await expect(page.locator('#homepage-quick-demo')).toHaveValue('aspect-ratio');
  await expect(page.locator('#homepage-quick-demo option[value="container-queries"]')).toContainText('demonstrated');
  await panel.getByRole('button', { name: /Article demos/ }).click();
  await page.locator('#homepage-idea-search').fill('subgrid');
  await page.locator('.homepage-proposal summary').click();
  await page.getByRole('button', { name: 'Mark demonstrated', exact: true }).click();
  await expect(page.locator('#homepage-status')).toContainText('Marked demonstrated');
  await expect(page.locator('.homepage-proposal')).toHaveCount(0);
  await page.locator('#homepage-idea-state').selectOption('demonstrated');
  await expect(page.locator('.homepage-proposal-state')).toHaveText('Demonstrated');
  await page.reload();
  await panel.getByRole('button', { name: /Article demos/ }).click();
  await page.locator('#homepage-idea-search').fill('subgrid');
  await expect(page.locator('.homepage-proposal')).toHaveCount(0);
});


testStudio('month-by-month scheduling fills unused articles once and persists clear month choices', async ({ page, studio }, testInfo) => {
  await page.goto(studio.url);
  const panel = page.locator('.homepage-panel');
  await expect(page.locator('#homepage-quick-demo')).toBeEnabled();
  await panel.getByRole('button', { name: 'Schedule demos', exact: true }).click();
  await expect(page.locator('[data-home-month]')).toHaveCount(18);
  await page.getByRole('button', { name: 'Fill unused articles', exact: true }).click();
  const selected = await page.locator('[data-home-month]').evaluateAll(fields => fields.map(field=>field.value).filter(Boolean));
  const unusedArticles = new Set(Object.values(demoArticles));
  unusedArticles.delete('container-query-units');
  expect(selected).toHaveLength(Math.min(17,unusedArticles.size));
  expect(new Set(selected.map(id=>demoArticles[id])).size).toBe(selected.length);
  await panel.screenshot({path:testInfo.outputPath('article-schedule.png')});
  expect(selected).not.toContain('container-queries');
  expect(selected).not.toContain('fluid-type');
  await page.getByRole('button', { name: 'Save schedule', exact: true }).click();
  await expect(page.locator('#homepage-schedule-status')).toContainText('Schedule saved');
  await page.reload();
  await panel.getByRole('button', { name: 'Schedule demos', exact: true }).click();
  expect(await page.locator('[data-home-month]').evaluateAll(fields=>fields.map(field=>field.value).filter(Boolean))).toEqual(selected);
});

testStudio('article previews open the executable demo without changing the saved selection', async ({ page, studio }) => {
  await page.goto(studio.url);
  const panel = page.locator('.homepage-panel');
  const selection = page.locator('#homepage-quick-demo');
  await expect(selection).toBeEnabled();
  const original = await selection.inputValue();
  expect(original).toBeTruthy();
  await page.getByRole('link', { name: 'Homepage demos' }).press('Enter');
  await expect(panel.getByRole('button', { name: /Article demos/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#homepage-idea-state')).toHaveValue('all');
  const demo = page.locator('.homepage-proposal').filter({ hasText: 'scroll-state' }).first();
  await demo.locator('summary').click();
  await demo.getByRole('link', { name: 'Preview demo', exact:true }).click();
  await expect(page.locator('.article-demo')).toBeVisible();
  await expect(page.locator('.css-in-action-code pre')).toContainText('container-type: scroll-state');
  await expect(page.getByRole('link',{name:'Read the full breakdown'})).toHaveAttribute('href','/articles/scroll-state/');
  await page.getByRole('link', { name: 'Back to Editorial Studio' }).click();
  await expect(panel.getByRole('button', { name: /Article demos/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.homepage-proposal').first()).toBeVisible();
  await expect(selection).toHaveValue(original);
});

testStudio('dense research history groups unique sources and contains every expanded link', async ({ page, studio }, testInfo) => {
  const hosts=['developer.mozilla.org','ishadeed.com','web.dev'];
  const sources=Array.from({length:45},(_,index)=>({title:index===0?'A very long source title '+ 'reference'.repeat(24):`CSS layout reference ${index+1}`,url:`https://${hosts[index%3]}/guides/layout-${index+1}`}));
  const scanId=randomUUID();
  await page.route('**/admin/api/state',async route=>{
    const response=await route.fetch();const data=await response.json();
    data.scans=[{id:scanId,createdAt:'2026-11-18T12:00:00Z',ideas:[],focus:'Responsive components and conditional border radius',days:30,sourceIds:['mdn','ahmad','webdev','kevin'],sources:[...sources,sources[0],sources[0]]}];
    await route.fulfill({response,json:data});
  });
  for(const width of [1440,1050,780,390]) {
    await page.setViewportSize({width,height:1000});await page.goto(studio.url);
    await page.locator('#scan-history > summary').click();
    const entry=page.locator('.history-entry');
    await expect(entry.locator('.history-coverage .coverage-missing')).toContainText('Kevin Powell');
    const summary=entry.getByText('View 45 sources across 3 sites',{exact:true});
    await expect(summary).toBeVisible();
    await expect(entry.locator('.history-source-groups')).toBeHidden();
    await summary.focus();await page.keyboard.press('Enter');
    await expect(entry.locator('.history-source-group')).toHaveCount(3);
    await expect(entry.locator('.history-source-group a')).toHaveCount(45);
    expect(new Set(await entry.locator('a').evaluateAll(links=>links.map(link=>link.href))).size).toBe(45);
    expect(await entry.evaluate(element=>element.scrollWidth <= element.clientWidth+1)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1)).toBe(true);
    if(width===1440 || width===390) await entry.screenshot({path:testInfo.outputPath(`research-history-${width}.png`)});
    const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
    expect(results.violations).toEqual([]);
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%';});
    const box=await entry.evaluate(element=>({width:element.clientWidth,scroll:element.scrollWidth,children:[...element.querySelectorAll('*')].filter(child=>child.getBoundingClientRect().right>element.getBoundingClientRect().right+1).map(child=>child.className||child.tagName)}));
    expect(box.scroll <= box.width+1,`${width}: ${JSON.stringify(box)}`).toBe(true);
  }
});
