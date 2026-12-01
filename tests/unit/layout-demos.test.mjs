import test from 'node:test';
import assert from 'node:assert/strict';
import { checkedRecord, loadContent, walk } from '../../src/build/content.mjs';
import { parseFragment } from 'parse5';
import { detail, page } from '../../src/build/pages.mjs';
import { renderDemo, labAsset, writeLabAssets } from '../../src/build/layout-demos/index.mjs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const source = (await loadContent(null,{includeUnpublished:true})).find(x=>x.slug==='flexbox-real-world-layouts');
const article = checkedRecord({...source,status:'draft',date:undefined});
test('the guide is reviewable, has stable destinations, and stays outside public collections', async()=>{
  assert.equal((await loadContent()).some(x=>x.path===source.path),source.status==='published');
  assert(!article.searchText.includes('::demo['));
  const html = detail(article);
  assert.equal((html.match(/<h3 id="layout-/g)||[]).length,14);
  assert.equal((html.match(/<h4 id="recipe-/g)||[]).length,9);
  assert.equal(walk(parseFragment(html)).filter(node=>node.tagName==='h2').length,7);
  assert.equal((html.match(/<a href="#layout-/g)||[]).length,14);
  assert(!/::demo\[|Production note|(?:Demo|Diagram|Visual) specification/.test(html));
  assert(!html.includes('data-article-url='));
  const shell = page({path:article.path,entry:article,body:html,robots:'noindex, nofollow'});
  assert(shell.includes('14 Real-World Layout Examples and Visual Guide'));
  assert(shell.includes('noindex, nofollow'));
});
test('only registered standalone Markdown markers activate trusted components',()=>{
  const record = body=>checkedRecord({...article,body});
  assert.throws(()=>detail(record('::demo[unknown]')),/Unknown article demo/);
  assert.throws(()=>detail(record('::demo[invalid.id]')),/Invalid demo marker/);
  assert(!detail(record('`::demo[flex-navigation]`')).includes('shadowrootmode'));
  assert(!detail(record('> ::demo[flex-navigation]')).includes('shadowrootmode'));
  assert(!detail(checkedRecord({...article,format:'html',body:'<p>::demo[flex-navigation]</p>'})).includes('shadowrootmode'));
  assert(!renderDemo('flex-navigation').includes('<script'));
});
test('the static publication path can supply the same assets as Studio',async()=>{
  const tmp = await mkdtemp(join(tmpdir(),'tcl-lab-assets-'));
  try {
    await writeLabAssets(tmp);
    for (const name of ['sample.css','lab.js','defaults.css','windows.css']) {
      assert.equal(await readFile(join(tmp,'assets/layout-lab',name),'utf8'), await labAsset(name));
    }
    assert.equal(await labAsset('../server.mjs'),null);
  } finally { await rm(tmp,{recursive:true,force:true}); }
});
