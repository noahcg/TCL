import { productionDemos } from './production.mjs';
import { logicalPropertiesDemos } from './logical-properties.mjs';
import { gridDemos } from './grid.mjs';
import { parseFragment } from 'parse5';
import { customPropertiesDemos } from './custom-properties.mjs';
import { flexboxDemos, patternIds } from './flexbox.mjs';

export const examples = new Map(Object.entries(flexboxDemos).map(([id,spec]) => [id,{ ...spec, skin:'flexbox.css' }]));
for (const [id, spec] of Object.entries(productionDemos)) examples.set(id, spec);
for (const [id, spec] of Object.entries(logicalPropertiesDemos)) examples.set(id, spec);
export const indexes = new Map([['flex-index', {
  title: 'Visual index of layouts',
  entries: patternIds.map(id => ({ demo:'flex-'+id, anchor:'layout-'+id })),
}]]);

// Inspect only whole top-level paragraphs. Quoted, fenced and inline examples
// of the author syntax remain ordinary text.
export function markersIn(html) {
  if (!html.includes('<p>::demo[')) return [];
  const fragment = parseFragment(html, { sourceCodeLocationInfo:true });
  const markers = [];
  for (const node of fragment.childNodes) {
    if (node.tagName !== 'p' || node.childNodes.length !== 1) continue;
    const text = node.childNodes[0].value;
    if (!text?.startsWith('::demo[')) continue;
    const match = /^::demo\[([a-z0-9]+(?:-[a-z0-9]+)*)\]$/.exec(text);
    if (!match) throw new Error('Invalid demo marker: '+text);
    const id = match[1];
    const spec = examples.get(id) || indexes.get(id) || customPropertiesDemos.get(id) || gridDemos.get(id);
    if (!spec) throw new Error('Unknown article demo: '+id);
    const { startOffset, endOffset } = node.sourceCodeLocation;
    markers.push({ id, title:spec.title, startOffset, endOffset });
  }
  return markers;
}
