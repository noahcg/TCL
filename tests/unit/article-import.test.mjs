import test from 'node:test';
import assert from 'node:assert/strict';
import { importArticle } from '../../src/admin/article-import.mjs';
import { draftRecord } from '../../src/admin/store.mjs';

test('Article import preserves Markdown body and parses its title, summary and tags', () => {
  const body = '## An example\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n```html\n<div>Try it</div>\n```\n\n[Docs](https://developer.mozilla.org/)';
  const markdown = `\uFEFF\n\n~~~markdown\n# Put **CSS** to work\n\n**Summary:** Start with a layout.\nTags: css, layout, css\n\n${body}\n~~~\n`.replaceAll('\n', '\r\n');
  const draft = importArticle(markdown, new Set(['put-css-to-work', 'put-css-to-work-2']));
  assert.equal(draft.title, 'Put CSS to work');
  assert.equal(draft.slug, 'put-css-to-work-3');
  assert.equal(draft.summary, 'Start with a layout.');
  assert.deepEqual(draft.tags, ['css', 'layout']);
  assert.equal(draft.body, body);
  assert.equal(draftRecord(draft).status, 'draft');
});

test('Article import accepts plain text and keeps the opening paragraph in the body', () => {
  const draft = importArticle('配置のヒント\nUse a gap to separate items.\n\nThen test it at narrow widths.', new Set(['article']));
  assert.equal(draft.slug, 'article-2');
  assert.equal(draft.summary, 'Use a gap to separate items.');
  assert.match(draft.body, /^Use a gap to separate items\./);
  assert.throws(() => importArticle('    ', new Set()), /Paste an article/);
  assert.throws(() => importArticle('# Title only\n\nTags: css', new Set()), /Include the article body/);
  assert.throws(() => importArticle('a'.repeat(100_001), new Set()), /100,000 characters/);
});
