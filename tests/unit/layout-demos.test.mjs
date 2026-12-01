import test from 'node:test';
import assert from 'node:assert/strict';
import { checkedRecord, loadContent } from '../../src/build/content.mjs';
import { detail, detailRoutes, page } from '../../src/build/pages.mjs';
import { renderDemo, labAsset, writeLabAssets } from '../../src/build/layout-demos/index.mjs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const source = (await loadContent(null,{includeUnpublished:true})).find(x=>x.slug==='flexbox-real-world-layouts');
const article = checkedRecord({...source,status:'draft',date:undefined});
test('the guide is reviewable, has stable destinations, and stays outside public collections', async()=>{
  assert.equal((await loadContent()).some(x=>x.path===source.path),source.status==='published');
  assert(!article.searchText.includes('::demo['));
  const routes = detailRoutes(article,[],{prefix:'/admin/draft-preview'});
  assert.equal(routes.length,19);
  assert.equal(routes.filter(route=>route.guideView.demo).length,14);
  assert.equal(routes.flatMap(route=>route.guideView.demoIds).sort().join(),[...article.demoIds].sort().join());
  assert.equal(routes.map(route=>route.guideView.html).join(''),article.html);
  const index = routes.find(route=>route.guideView.categories);
  assert.equal((index.body.match(/class="lab-thumb"/g)||[]).length,14);
  assert(!index.body.includes('class="layout-demo'));
  assert(routes.every(route=>!route.body.includes('::demo[')));
  const shell = page({...routes[0],robots:'noindex, nofollow'});
  assert(shell.includes('14 Real-World Layout Examples and Visual Guide'));
  assert(shell.includes('noindex, nofollow'));
});
test('published guide pages use their own canonical and share URL with a common editorial identity',()=>{
  const published = { ...article, status:'published' };
  const routes = detailRoutes(published);
  const index = routes.find(route=>route.guideView.categories);
  const pattern = routes.find(route=>route.guideView.demo);
  const siteUrl = 'https://www.thecascadelounge.com';
  const shell = page({ ...pattern, siteUrl });
  assert(shell.includes(`rel="canonical" href="${siteUrl + pattern.path}"`));
  assert(shell.includes(`"isPartOf":{"@id":"${siteUrl + article.path}#webpage"}`));
  assert(!shell.includes('"@type":"BlogPosting"'));
  assert(shell.includes(`data-article-url="${article.path}" data-share-url="${pattern.path}"`));
  assert(page({ ...index, siteUrl }).includes('"@type":"CollectionPage"'));
});
test('only registered standalone Markdown markers activate trusted components',()=>{
  const record = body=>checkedRecord({...article,visualGuide:undefined,body});
  assert.throws(()=>detail(record('::demo[unknown]')),/Unknown article demo/);
  assert.throws(()=>detail(record('::demo[invalid.id]')),/Invalid demo marker/);
  assert(!detail(record('`::demo[flex-navigation]`')).includes('shadowrootmode'));
  assert(!detail(record('> ::demo[flex-navigation]')).includes('shadowrootmode'));
  assert(!detail(checkedRecord({...article,visualGuide:undefined,format:'html',body:'<p>::demo[flex-navigation]</p>'})).includes('shadowrootmode'));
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
