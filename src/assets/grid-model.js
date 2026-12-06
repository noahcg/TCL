export const escapeGrid = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);

export function gridRule(selector, declarations) {
  return `${selector} {\n${Object.entries(declarations)
    .filter(([, value]) => value !== '' && value != null)
    .map(([property, value]) => `  ${property}: ${value};`).join('\n')}\n}`;
}

export const pixels = value => `${value}px`;
export const columns = count => `repeat(${count}, minmax(0, 1fr))`;
export const gap = value => ({ gap: pixels(value) });
export const stage = (html, props, ...rules) => ({
  html: `<div class="grid">${html}</div>`,
  css: [gridRule('.grid', { display:'grid', ...props }), ...rules].join('\n\n'),
});
export const boxes = (count, labels = []) => Array.from({ length:count }, (_, index) =>
  `<div class="item item-${index + 1}">${escapeGrid(labels[index] ?? index + 1)}</div>`).join('\n  ');

export const itemFields = {
  label:'Item label', body:'Item content', 'grid-area':'Grid area',
  'grid-column-start':'Column start', 'grid-column-end':'Column end',
  'grid-row-start':'Row start', 'grid-row-end':'Row end',
  'justify-self':'Justify self', 'align-self':'Align self', order:'Order', 'z-index':'Stacking index',
  'min-inline-size':'Minimum inline size', 'max-inline-size':'Maximum inline size', 'aspect-ratio':'Aspect ratio',
};
export const baseGrid = {
  display:'grid', 'grid-template-columns':columns(3), 'grid-template-rows':'repeat(2, 4rem)',
  'grid-template-areas':'', 'grid-auto-columns':'minmax(4rem, 1fr)', 'grid-auto-rows':'minmax(4rem, auto)',
  'grid-auto-flow':'row', gap:'12px', 'row-gap':'', 'column-gap':'',
  'justify-items':'stretch', 'align-items':'stretch', 'justify-content':'normal', 'align-content':'normal',
  direction:'ltr', 'writing-mode':'horizontal-tb',
};
const named = (labels, areas) => labels.map((label, index) => ({ label, 'grid-area':areas[index] }));
const shellLabels = ['Header','Navigation','Main content','Aside','Footer'];
const shellAreas = ['header','nav','main','aside','footer'];
const shell = (tracks, areaTemplate) => ({
  grid:{ 'grid-template-columns':tracks, 'grid-template-rows':'auto 1fr auto', 'grid-template-areas':areaTemplate },
  items:named(shellLabels, shellAreas),
});
export const presets = {
  'Basic grid':{ items:named(['One','Two','Three','Four','Five','Six'], []) },
  'Responsive cards':{ grid:{ 'grid-template-columns':'repeat(auto-fit, minmax(min(100%, 10rem), 1fr))', 'grid-template-rows':'none' },
    items:named(['Field notes','New releases','Reading room','Workshop'], []) },
  Dashboard:shell('minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr)', '"header header header" "nav main aside" "footer footer footer"'),
  'Magazine layout':{ grid:{ 'grid-template-columns':columns(4), 'grid-auto-rows':'minmax(5rem, auto)' },
    items:[{label:'Cover story','grid-area':'1 / 1 / span 2 / span 2'}, ...named(['Interview','Reviews','Index','Essay'],[])] },
  'Holy Grail layout':shell('minmax(0, 9rem) minmax(0, 1fr) minmax(0, 9rem)', '"header header header" "nav main aside" "footer footer footer"'),
  'Bento grid':{ grid:{ 'grid-template-columns':columns(3), 'grid-auto-flow':'row dense' },
    items:[{label:'Overview','grid-area':'span 2 / span 2'}, ...named(['Weather','Agenda','Saved articles','Today'],[])] },
  'Twelve-column system':{ grid:{ 'grid-template-columns':columns(12), 'grid-template-rows':'none' },
    items:[{label:'Main','grid-column-end':'span 8'},{label:'Aside','grid-column-end':'span 4'},{label:'Footer','grid-column-end':'span 12'}] },
  'Image gallery':{ grid:{ 'grid-template-columns':columns(3), 'grid-template-rows':'none' },
    items:[{label:'Lead image','grid-column-end':'span 2','aspect-ratio':'2 / 1'}, ...named(['Portrait','Street','Studio'],[]).map(item=>({...item,'aspect-ratio':'1'}))] },
  'Application shell':shell('minmax(0, 10rem) minmax(0, 1fr)', '"header header" "nav main" "nav aside" "footer footer"'),
  'Full-bleed article':{ grid:{ 'grid-template-columns':'[full-start] 1fr [content-start] minmax(0, 26rem) [content-end] 1fr [full-end]', 'grid-template-rows':'none' },
    items:['Title','Image','Body','Pull quote'].map((label,i)=>({label,'grid-column-start':i===1?'full-start':'content-start','grid-column-end':i===1?'full-end':'content-end'})) },
  'Subgrid cards':{ grid:{ 'grid-template-columns':columns(3), 'grid-template-rows':'none' },
    items:[{label:'Studio',body:'A desk and a lamp.'},{label:'Workshop',body:'A larger table with room for a visiting team.'},{label:'Reading room',body:'Open every morning.'}], subgrid:true },
};

export function playgroundState(preset = 'Basic grid') {
  const spec = structuredClone(presets[preset]);
  return { preset, width:640, height:0, grid:{ ...baseGrid, ...spec.grid },
    items:spec.items, subgrid:!!spec.subgrid, selected:0, axes:{}, guides:{} };
}

export function playgroundExample(state) {
  const html = state.items.map(({ label, body }, index) => state.subgrid
    ? `<article class="item item-${index+1}">\n    <strong>${escapeGrid(label)}</strong>\n    <p>${escapeGrid(body || 'Card description.')}</p>\n    <span>Details</span>\n  </article>`
    : `<div class="item item-${index+1}">${escapeGrid(label)}${body?`<p>${escapeGrid(body)}</p>`:''}</div>`).join('\n  ');
  const itemRules = state.items.flatMap((item,index) => {
    const { label, body, ...styles } = item;
    const { 'grid-area':area, ...longhands } = styles;
    const declarations = { 'grid-area':area, ...longhands };
    return Object.values(declarations).some(Boolean) ? [gridRule(`.item-${index+1}`,declarations)] : [];
  });
  const subgrid = state.subgrid ? [
    gridRule('.item', {display:'grid', 'grid-template-rows':'auto 1fr auto'}),
    `@supports (grid-template-rows: subgrid) {\n  .item { grid-row: span 3; grid-template-rows: subgrid; }\n}`,
  ] : [];
  return stage(`\n  ${html}\n`, {...state.grid, 'inline-size':state.width ? `min(100%, ${pixels(state.width)})` : '',
    'block-size':state.height ? pixels(state.height) : ''}, ...subgrid, ...itemRules);
}

export function rectangularAreas(rows) {
  if (!rows.length) return true;
  const width = rows[0].length;
  if (!width || rows.some(row => row.length !== width)) return false;
  const bounds = new Map();
  rows.forEach((row,y)=>row.forEach((name,x)=>{
    if (/^\.+$/.test(name)) return;
    const edge = bounds.get(name) || { left:x, right:x, top:y, bottom:y, count:0 };
    edge.left = Math.min(edge.left,x);
    edge.right = Math.max(edge.right,x);
    edge.bottom = y;
    edge.count++;
    bounds.set(name,edge);
  }));
  return [...bounds.values()].every(edge => edge.count === (edge.right-edge.left+1)*(edge.bottom-edge.top+1));
}

export function validGridValue(property, value, supports) {
  if (!value) return true;
  // Values are applied only to known properties. Keep variable references,
  // escape sequences, at-rules and declaration delimiters outside this editor.
  if (value.length > 240 || !/^[\w\s.%,+*/()[\]"'-]+$/.test(value) ||
      /\/\*|\b(?:url|var|env|attr)\s*\(/i.test(value) ||
      [...value.matchAll(/repeat\(\s*(\d+)/gi)].some(([,n])=>Number(n)>24) ||
      [...value.matchAll(/-?(?:\d*\.)?\d+/g)].some(([n])=>Math.abs(Number(n))>2000)) return false;
  if (/^grid-(?:column|row)-(?:start|end)$/.test(property) || property === 'grid-area') {
    if ([...value.matchAll(/(?:^|[\s/])(-?\d+)(?=$|[\s/])/g)].some(([,n])=>Math.abs(Number(n))>32)) return false;
  }
  return supports(property,value);
}
