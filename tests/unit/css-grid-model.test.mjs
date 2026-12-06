import test from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/build/content.mjs';
import { detailRoutes, home } from '../../src/build/pages.mjs';
import { playgroundExample, playgroundState, presets, rectangularAreas, validGridValue } from '../../src/assets/grid-model.js';

test('Grid Fundamentals retains the beginner lessons and deeper labs', async()=>{
  const entries=await loadContent(null,{includeUnpublished:true});
  const articles=entries.filter(({type,slug})=>type==='article' && /^css-grid(?:-|$)/.test(slug));
  const fundamentals=articles.find(entry=>entry.slug==='css-grid');
  assert.ok(fundamentals);
  const routes=articles.flatMap(entry=>detailRoutes(entry,entries));
  assert.equal(routes.filter(route=>route.entry).length,articles.length);
  assert.equal(new Set(routes.map(route=>route.title)).size,routes.length);
  const intro=routes.find(route=>route.path==='/articles/css-grid/');
  assert.deepEqual(intro.guideView.demoIds,['grid-first','grid-anatomy','grid-versus-flex','grid-fractions']);
  assert.deepEqual(intro.entry.guide.sections.map(section=>section.label),['Start here','Sizing','Placement','Alignment']);
  assert.match(intro.body,/Turn the card grid into a two-column layout/);
  assert.match(intro.body,/Give one card a row of its own/);
  const demos=routes.flatMap(route=>(route.guideView || route.entry).demoIds);
  assert.equal(demos.length,articles.some(entry=>entry.slug==='css-grid-responsive')?52:23);
  assert.equal(new Set(demos).size,demos.length);
  for (const route of routes) {
    assert.match(route.body,/<h1\b/);
    if (route.guideView) {
      assert.match(route.body,/class="guide-nav"/);
      assert.match(route.body,/aria-current="page"/);
    }
  }
});

test('Read the latest starts a series when both articles are published',async()=>{
  const intro={slug:'css-grid',path:'/articles/css-grid/'};
  const latest={slug:'css-grid-responsive',path:'/articles/css-grid-responsive/',seriesStart:intro.slug};
  assert.match(home([latest,intro]),/home-button-primary" href="\/articles\/css-grid\/">Read the latest/);
  assert.match(home([latest]),/home-button-primary" href="\/articles\/css-grid-responsive\/">Read the latest/);
  const unrelated={slug:'other',path:'/articles/other/'};
  assert.match(home([unrelated,latest,intro]),/home-button-primary" href="\/articles\/other\/">Read the latest/);
});

test('template areas reject nonrectangular and disconnected shapes',()=>{
  assert.equal(rectangularAreas([['x','x'],['x','y']]),false);
  assert.equal(rectangularAreas([['x','.'],['.','x']]),false);
  assert.equal(rectangularAreas([['x','x'],['y']]),false);
  assert.equal(rectangularAreas([['x','x'],['.','y']]),true);
});

test('validation rejects extra declarations, external references, and excessive track counts',()=>{
  const browserAccepts=()=>true;
  for (const value of ['1fr; color: red','url(a)','repeat(400, 1fr)','1fr /*','var(--track)']) {
    assert.equal(validGridValue('grid-template-columns',value,browserAccepts),false);
  }
  assert.equal(validGridValue('grid-column-start','900',browserAccepts),false);
  assert.equal(validGridValue('grid-template-columns','[start] repeat(3, minmax(0, 1fr))',browserAccepts),true);
});

test('presets are independent and item labels are escaped in generated HTML',()=>{
  for (const name of Object.keys(presets)) {
    const state=playgroundState(name);
    state.items[0].label='<img onerror=alert(1)>';
    const example=playgroundExample(state);
    assert.match(example.html,/&lt;img/);
    assert.doesNotMatch(example.html,/<img/);
    assert.notEqual(playgroundState(name).items[0].label,state.items[0].label);
    assert.match(example.css,/display: grid;/);
  }
});
