import mdnCss from 'mdn-data/css/index.js';
import { escapeHtml as e } from '../content.mjs';
import { highlightCode } from '../highlight.mjs';
import { codePanel } from './chrome.mjs';
import { gridExamples } from '../../assets/grid-examples.js';
import { gridPatterns } from '../../assets/grid-patterns.js';
import { playgroundExample, playgroundState } from '../../assets/grid-model.js';
import { gridReference } from './grid-reference.mjs';

export const gridDemos = new Map([
  ...Object.entries(gridExamples), ...Object.entries(gridPatterns),
  ['grid-playground',{title:'Grid Playground', note:'Choose a preset or build a grid from scratch. Editing is local to this browser tab.', build:()=>playgroundExample(playgroundState())}],
  ['grid-reference',{title:'Grid property reference'}],
]);

const initialExample = spec => spec.build(Object.fromEntries((spec.fields || []).map(field=>[field.key,field.value])));
export const gridDefaults = () => [...gridDemos].filter(([,spec])=>spec.build).map(([id,spec]) =>
  `:host([data-grid-preview="${id}"]:not([data-live])) {\n${initialExample(spec).css}\n}`).join('\n');
export const hasGridDemos = view => Boolean(view?.demoIds?.some(id=>gridDemos.has(id)));

export function renderGridDemo(id) {
  if (id === 'grid-reference') return gridReference(mdnCss.properties);
  const spec = gridDemos.get(id);
  const {html,css} = initialExample(spec);
  const titleId = id + '-title';
  const pattern = Object.hasOwn(gridPatterns,id);
  return `<figure class="layout-demo grid-demo" id="${id}" data-grid-demo="${id}" aria-labelledby="${titleId}">
    <figcaption class="grid-demo-caption"><strong id="${titleId}">${e(spec.title)}</strong><p>${e(spec.note)}</p></figcaption>
    <div class="grid-stage" tabindex="0" role="region" aria-label="${e(spec.title)} preview, scrollable when needed">
      <div class="grid-window" data-grid-preview="${id}">
        <template shadowrootmode="open"><link rel="stylesheet" href="/assets/grid-specimen.css">
          <link rel="stylesheet" href="/assets/layout-lab/grid-defaults.css"><div data-specimen>${html}</div><div data-overlay aria-hidden="true"></div>
        </template>
      </div>
    </div>
    <div class="grid-controls" hidden></div>
    <p class="grid-measure" data-measure hidden></p>
    <div class="lab-panels"><div class="lab-source">${codePanel('css',highlightCode(css,'css'),{open:!pattern})}${id==='grid-playground'||pattern?codePanel('html',highlightCode(html,'html')):''}</div></div>
    <span class="visually-hidden" data-grid-status role="status"></span>
  </figure>`;
}
